
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import crypto from "node:crypto";
import { ensureSchema } from "../schema.js";
import { mailReady, sendMail } from "../mail.js";

const router = express.Router();

// USER REGISTRATION
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email.toLowerCase()]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email`,
      [name.trim(), email.toLowerCase(), hashedPassword]
    );

    res.status(201).json({
      success: true,
      message: "Registration successful",
      user: result.rows[0]
    });

  } catch (error) {
    console.error("Registration error:", error.message);
    res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
});

// USER LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const user = result.rows[0];

    const validPassword = await bcrypt.compare(
      password,
      user.password
    );

    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
});

const hash = (t) => crypto.createHash("sha256").update(t).digest("hex");
const siteUrl = () => process.env.VERCEL_ENV === "preview"
  ? `https://${process.env.VERCEL_URL}`
  : process.env.APP_URL || "https://career-pilot-copy-liard.vercel.app";

router.post("/forgot", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  if (!mailReady()) {
    return res.status(503).json({ message: "Password reset email is not set up yet. Contact the site owner." });
  }
  try {
    await ensureSchema();
    const user = await pool.query("SELECT id FROM users WHERE email=$1", [email]);
    if (user.rowCount) {
      const token = crypto.randomBytes(32).toString("hex");
      // At most one email every 2 minutes per account.
      const saved = await pool.query(
        `INSERT INTO password_resets (email, token_hash, expires_at)
         VALUES ($1,$2, now() + interval '30 minutes')
         ON CONFLICT (email) DO UPDATE SET token_hash=$2, expires_at=now() + interval '30 minutes', created_at=now()
         WHERE password_resets.created_at < now() - interval '2 minutes'`,
        [email, hash(token)]);
      if (saved.rowCount) {
        await sendMail(email, "Reset your CareerPilot password",
          `Open this link within 30 minutes to set a new password:\n${siteUrl()}/reset?token=${token}\n\nIf you did not ask for this, ignore this email.`);
      }
    }
    res.json({ message: "If that email is registered, a reset link has been sent. Check spam too." });
  } catch (error) {
    console.error("Forgot password error:", error.message);
    res.status(500).json({ message: "Could not send the email. Please try later." });
  }
});

router.post("/reset", async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password || password.length < 8) {
    return res.status(400).json({ message: "Password must contain at least 8 characters." });
  }
  try {
    await ensureSchema();
    const used = await pool.query(
      "DELETE FROM password_resets WHERE token_hash=$1 AND expires_at > now() RETURNING email", [hash(token)]);
    if (!used.rowCount) return res.status(400).json({ message: "This link is invalid or expired." });
    await pool.query("UPDATE users SET password=$1 WHERE email=$2",
      [await bcrypt.hash(password, 12), used.rows[0].email]);
    res.json({ message: "Password changed. Please sign in." });
  } catch (error) {
    console.error("Reset error:", error.message);
    res.status(500).json({ message: "Could not reset the password." });
  }
});

export default router;
