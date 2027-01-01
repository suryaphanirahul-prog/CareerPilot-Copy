// JobsPipe feed for India. Each job returned costs 1 credit, so cache for 6 hours.
import { skillsIn } from "./jobs.js";
import { hideLinks } from "../backend/applyToken.js";

const money = (j) => j.salary_string ||
  (j.min_annual_salary && j.max_annual_salary
    ? `${j.salary_currency || ""} ${j.min_annual_salary} - ${j.max_annual_salary} per year`
    : undefined);

export default async function handler(req, res) {
  // Query strings would bypass the cache and spend credits.
  if (req.url.includes("?")) return res.status(400).json({ message: "No parameters allowed" });
  const key = process.env.JOBSPIPE_API_KEY;
  if (!key) return res.status(503).json({ message: "JOBSPIPE_API_KEY is not set" });

  try {
    const response = await fetch("https://api.jobspipe.dev/v1/jobs/search", {
      method: "POST",
      headers: { Authorization: `Bearer ${key.trim()}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        job_title_or: ["developer", "software engineer", "backend", "full stack"],
        job_country_code_or: ["IN"],
        posted_at_max_age_days: 14,
        limit: 25,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return res.status(502).json({ message: `JobsPipe error ${response.status}` });

    const jobs = (await response.json()).data.map((j) => ({
      id: `jp-${j.id}`,
      title: j.job_title,
      company: j.company || "Company",
      location: j.location || "India",
      workMode: j.remote ? "Remote" : "Not specified",
      salary: money(j),
      source: "JobsPipe",
      applyUrl: j.final_url || j.url,
      skills: skillsIn(`${j.job_title} ${j.description || ""}`),
    }));

    res.setHeader("Cache-Control", "s-maxage=21600, stale-while-revalidate=3600");
    res.status(200).json({ jobs: hideLinks(jobs), sources: [{ name: "JobsPipe", count: jobs.length }] });
  } catch {
    res.status(502).json({ message: "Could not reach JobsPipe" });
  }
}
