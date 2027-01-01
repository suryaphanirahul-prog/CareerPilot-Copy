import express from "express";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { ensureSchema } from "../schema.js";
import { unseal } from "../applyToken.js";

const router = express.Router();
const FREE = () => Number(process.env.FREE_APPLIES || 5);
const PACKS = [1, 10, 50]; // 1 rupee = 1 job
const isAdmin = (email) => email === (process.env.ADMIN_EMAIL || "").trim().toLowerCase();

router.use(async (req, res, next) => {
  try {
    req.user = jwt.verify((req.headers.authorization || "").replace("Bearer ", ""), process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Please sign in again." });
  }
  try { await ensureSchema(); next(); } catch (e) { next(e); }
});

async function balance(db, email) {
  const { rows } = await db.query(
    `SELECT (SELECT COALESCE(SUM(credits),0) FROM payments WHERE email=$1 AND status='approved' AND kind='credits')::int AS paid,
            (SELECT COUNT(*) FROM unlocks WHERE email=$1)::int AS used`, [email]);
  return Math.max(0, FREE() + rows[0].paid - rows[0].used);
}

router.get("/me", async (req, res, next) => {
  try {
    const sub = await pool.query(
      "SELECT expires_at, emails FROM subscriptions WHERE email=$1 AND expires_at > now()", [req.user.email]);
    res.json({
      subscription: sub.rows[0] || null,
      subPrice: 2,
      email: req.user.email,
      admin: isAdmin(req.user.email),
      remaining: await balance(pool, req.user.email),
      free: FREE(),
      upiId: process.env.UPI_ID || "",
      upiName: process.env.UPI_NAME || "CareerPilot",
      packs: PACKS,
    });
  } catch (e) { next(e); }
});

router.post("/unlock", async (req, res, next) => {
  let id, url;
  try { [id, url] = unseal(req.body.token); } catch {
    return res.status(400).json({ message: "This job link expired. Refresh the page." });
  }
  let db;
  try {
    db = await pool.connect();
    await db.query("BEGIN");
    // Lock the user so two clicks cannot spend the same credit.
    await db.query("SELECT id FROM users WHERE email=$1 FOR UPDATE", [req.user.email]);
    const seen = await db.query("SELECT 1 FROM unlocks WHERE email=$1 AND job_id=$2", [req.user.email, id]);
    if (!seen.rowCount && !isAdmin(req.user.email)) {
      if ((await balance(db, req.user.email)) < 1) {
        await db.query("ROLLBACK");
        return res.status(402).json({ message: "No applies left." });
      }
      await db.query("INSERT INTO unlocks (email, job_id) VALUES ($1,$2)", [req.user.email, id]);
    }
    await db.query("COMMIT");
    res.json({ url, remaining: await balance(db, req.user.email) });
  } catch (e) {
    await db?.query("ROLLBACK");
    next(e);
  } finally {
    db?.release();
  }
});

router.post("/payments", async (req, res, next) => {
  const kind = req.body.kind === "subscription" ? "subscription" : "credits";
  const credits = kind === "subscription" ? 2 : Number(req.body.credits); // amount in rupees
  const utr = String(req.body.utr || "").trim();
  if ((kind === "credits" && !PACKS.includes(credits)) || !/^\d{12}$/.test(utr)) {
    return res.status(400).json({ message: "Enter the 12-digit UPI reference (UTR) number." });
  }
  try {
    const result = await pool.query(
      "INSERT INTO payments (email, credits, utr, kind) VALUES ($1,$2,$3,$4) ON CONFLICT (utr) DO NOTHING",
      [req.user.email, credits, utr, kind]);
    if (!result.rowCount) return res.status(409).json({ message: "This reference number was already used." });
    res.status(201).json({ message: "Sent. It is activated after the owner confirms your payment." });
  } catch (e) { next(e); }
});

router.get("/payments", async (req, res, next) => {
  try {
    const admin = isAdmin(req.user.email);
    const { rows } = await pool.query(
      `SELECT id, email, credits, utr, kind, status, created_at FROM payments
       ${admin ? "" : "WHERE email=$1"} ORDER BY (status='pending') DESC, id DESC LIMIT 100`,
      admin ? [] : [req.user.email]);
    res.json({ payments: rows });
  } catch (e) { next(e); }
});

router.post("/payments/:id", async (req, res, next) => {
  if (!isAdmin(req.user.email)) return res.status(403).json({ message: "Owner only." });
  const status = req.body.approve ? "approved" : "rejected";
  try {
    await pool.query(`WITH done AS (
         UPDATE payments SET status=$1 WHERE id=$2 AND status='pending' RETURNING email, kind, status)
       INSERT INTO subscriptions (email, expires_at)
       SELECT email, now() + interval '30 days' FROM done WHERE kind='subscription' AND status='approved'
       ON CONFLICT (email) DO UPDATE SET emails=true,
         expires_at = GREATEST(subscriptions.expires_at, now()) + interval '30 days'`,
      [status, Number(req.params.id) || 0]);
    res.json({ status });
  } catch (e) { next(e); }
});

router.post("/emails", async (req, res, next) => {
  try {
    await pool.query("UPDATE subscriptions SET emails=$1 WHERE email=$2", [Boolean(req.body.on), req.user.email]);
    res.json({ on: Boolean(req.body.on) });
  } catch (e) { next(e); }
});

router.use((error, req, res, _next) => {
  console.error("Account error:", error.message);
  res.status(500).json({ message: "Something went wrong. Please try again." });
});

export default router;
