// Job links are sent encrypted, so they can only be opened through /api/account/unlock.
import crypto from "node:crypto";

const key = () => {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set");
  return crypto.createHash("sha256").update(`apply:${process.env.JWT_SECRET}`).digest();
};

export function seal(job) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(JSON.stringify([job.id, job.applyUrl]), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}

export function unseal(token) {
  const raw = Buffer.from(String(token), "base64url");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12), { authTagLength: 16 });
  decipher.setAuthTag(raw.subarray(12, 28));
  return JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8"));
}

export const hideLinks = (jobs) => jobs.map(({ applyUrl, ...job }) =>
  ({ ...job, applyToken: applyUrl ? seal({ id: job.id, applyUrl }) : null }));
