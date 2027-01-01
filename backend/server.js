import authRoutes from "./routes/auth.js";
import express from "express";
import cors from "cors";
import pool from "./config/db.js";

const app = express();
const PORT = 5000;

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174"
  ]
}));

app.use(express.json());
app.use("/api/auth", authRoutes);

// Backend health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "CareerMatch backend is running!",
  });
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

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`CareerMatch backend running on port ${PORT}`);
  });
}

export default app;
