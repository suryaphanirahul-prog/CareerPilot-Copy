import authRoutes from "./routes/auth.js";
import express from "express";
import cors from "cors";
import pool from "./config/db.js";
import accountRoutes from "./routes/account.js";
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const PORT = 5000;

const allowedOrigins = [
  "http://localhost:5173", "http://localhost:5174",
  "http://127.0.0.1:5173", "http://127.0.0.1:5174",
  process.env.FRONTEND_URL
].filter(Boolean);
app.use(cors({ origin(origin, callback) { if (!origin || allowedOrigins.includes(origin)) return callback(null, true); return callback(new Error("Origin not allowed by CORS")); } }));

app.use(express.json({limit:"7mb"}));
const dbReady = initializeDatabase();
app.use((req,res,next)=>dbReady.then(()=>next()).catch(error=>{console.error("Database initialization failed:",error.message);res.status(503).json({success:false,message:"Database is not ready."});}));
app.use("/api/auth", authRoutes);
app.use("/api/account", accountRoutes);

// Backend health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "CareerMatch backend is running!",
  });
});

// Setup check: reports status only, never the secret values
app.get("/api/check", async (req, res) => {
  const url = process.env.DATABASE_URL || "";
  const result = {
    DATABASE_URL: !url ? "MISSING" : /^postgres(ql)?:\/\//.test(url) ? "set" : "WRONG FORMAT (must start with postgresql://)",
    JWT_SECRET: process.env.JWT_SECRET ? "set" : "MISSING",
  };
  try {
    await pool.query("SELECT id, name, email, password FROM users LIMIT 1");
    result.database = "OK";
  } catch (error) {
    result.database = `FAILED (${error.code || error.name})`;
  }
  res.json(result);
});

// PostgreSQL connection test
app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT NOW() AS current_time"
    );

    res.json({
      success: true,
      message: "PostgreSQL connected successfully!",
      time: result.rows[0].current_time,
    });
  } catch (error) {
    console.error("Database error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

async function initializeDatabase(){
  const schemaPath=path.join(path.dirname(fileURLToPath(import.meta.url)),'schema.sql');
  await pool.query(await fs.readFile(schemaPath,'utf8'));
  if(process.env.ADMIN_EMAIL){
    await pool.query("UPDATE users SET role='admin' WHERE lower(email)=lower($1)",[process.env.ADMIN_EMAIL]);
  }
}

if (!process.env.VERCEL) {
  dbReady.then(() => app.listen(PORT, () => {
    console.log(`CareerPilot backend running on port ${PORT}`);
  })).catch(error=>{console.error('Database initialization failed:',error.message);process.exit(1);});
}

export default app;
