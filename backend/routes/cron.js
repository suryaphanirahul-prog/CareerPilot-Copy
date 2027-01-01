import express from "express";
import pool from "../config/db.js";
import { ensureSchema } from "../schema.js";
import { mailReady, sendMail } from "../mail.js";

const router = express.Router();
const site = () => process.env.APP_URL || "https://career-pilot-copy-liard.vercel.app";

router.post("/digest", async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ message: "Not allowed" });
  if (!mailReady()) return res.status(503).json({ message: "Email is not set up" });
  try {
    await ensureSchema();
    const feeds = await Promise.allSettled(["/api/jobs", "/api/jobspipe"].map(async (path) => {
      const r = await fetch(site() + path);
      if (!r.ok) throw new Error(`${path} ${r.status}`);
      return (await r.json()).jobs;
    }));
    const jobs = feeds.flatMap((f) => f.value || []);
    if (!jobs.length) return res.status(502).json({ message: "No jobs loaded" });

    const seen = await pool.query("SELECT job_id FROM seen_jobs WHERE job_id = ANY($1)", [jobs.map((j) => j.id)]);
    const old = new Set(seen.rows.map((r) => r.job_id));
    const fresh = jobs.filter((j) => !old.has(j.id));
    let sent = 0, failed = 0;

    if (fresh.length) {
      const list = fresh.slice(0, 20).map((j) => `- ${j.title} | ${j.company} | ${j.location}`).join("\n");
      const { rows } = await pool.query("SELECT email FROM subscriptions WHERE emails AND expires_at > now()");
      for (const { email } of rows) {
        try {
          await sendMail(email, `${fresh.length} new jobs on CareerPilot`,
            `${list}\n\nSee and apply: ${site()}/jobs\nStop these emails: ${site()}/settings`);
          sent++;
        } catch (e) { failed++; console.error("Digest mail error:", e.message); }
      }
      // If every email failed, keep the jobs as new so the next run retries.
      if (sent || !failed) {
        await pool.query("INSERT INTO seen_jobs (job_id) SELECT unnest($1::text[]) ON CONFLICT DO NOTHING",
          [fresh.map((j) => j.id)]);
      }
    }
    res.json({ newJobs: fresh.length, sent, failed });
  } catch (error) {
    console.error("Digest error:", error.message);
    res.status(500).json({ message: "Digest failed" });
  }
});

export default router;
