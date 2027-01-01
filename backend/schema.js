import pool from "./config/db.js";

let ready;
export function ensureSchema() {
  ready ??= pool.query(`
    CREATE TABLE IF NOT EXISTS password_resets (
      email TEXT PRIMARY KEY, token_hash TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
    CREATE TABLE IF NOT EXISTS unlocks (
      email TEXT NOT NULL, job_id TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (email, job_id));
    CREATE TABLE IF NOT EXISTS payments (
      id SERIAL PRIMARY KEY, email TEXT NOT NULL, credits INT NOT NULL, utr TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'pending', created_at TIMESTAMPTZ NOT NULL DEFAULT now());
    ALTER TABLE payments ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'credits';
    CREATE TABLE IF NOT EXISTS subscriptions (
      email TEXT PRIMARY KEY, expires_at TIMESTAMPTZ NOT NULL, emails BOOLEAN NOT NULL DEFAULT true);
    CREATE TABLE IF NOT EXISTS seen_jobs (job_id TEXT PRIMARY KEY, first_seen TIMESTAMPTZ NOT NULL DEFAULT now());
  `).catch((e) => { ready = undefined; throw e; });
  return ready;
}
