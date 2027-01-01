// Live jobs from public company career boards, plus Adzuna (India) if keys are set.
import { hideLinks } from "../backend/applyToken.js";

const BOARDS = {
  greenhouse: ["phonepe", "postman", "groww", "druva", "rubrik", "databricks", "mongodb", "stripe"],
  lever: ["meesho", "cred", "paytm", "mindtickle"],
  ashby: ["notion", "openai"],
};
const INDIA = /india|bengaluru|bangalore|hyderabad|pune|mumbai|chennai|delhi|gurgaon|gurugram|noida|kolkata|ahmedabad/i;
const SKILLS = ["Java", "Spring Boot", "Microservices", "REST API", "SQL", "Python", "React", "Angular",
  "JavaScript", "TypeScript", "Node.js", "AWS", "Azure", "Docker", "Kubernetes", "Kafka", "Git", "C#", "C++",
  "MongoDB", "PostgreSQL", "MySQL"];

export const skillsIn = (text) => SKILLS.filter((s) =>
  new RegExp(`(^|[^a-z0-9])${s.replace(/[.+#]/g, "\\$&")}($|[^a-z0-9+#])`, "i").test(text));

const job = (id, title, company, location, applyUrl, source, text = "") => ({
  id, title, company, location, applyUrl, source,
  workMode: /remote/i.test(location) ? "Remote" : "Not specified",
  skills: skillsIn(`${title} ${text}`),
});

const get = async (url) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(r.status);
  return r.json();
};

const readers = {
  greenhouse: async (c) => (await get(`https://boards-api.greenhouse.io/v1/boards/${c}/jobs?content=true`)).jobs
    .map((j) => job(`g-${j.id}`, j.title, c, j.location?.name || "", j.absolute_url, "Company careers", j.content)),
  lever: async (c) => (await get(`https://api.lever.co/v0/postings/${c}?mode=json`))
    .map((j) => job(`l-${j.id}`, j.text, c, j.categories?.location || "", j.hostedUrl, "Company careers", j.descriptionPlain)),
  ashby: async (c) => (await get(`https://api.ashbyhq.com/posting-api/job-board/${c}`)).jobs
    .map((j) => job(`a-${j.id}`, j.title, c, j.location || "", j.jobUrl, "Company careers", j.descriptionPlain)),
};

async function adzuna() {
  const { ADZUNA_APP_ID: id, ADZUNA_APP_KEY: key } = process.env;
  if (!id || !key) return [];
  const pages = await Promise.all([1, 2, 3, 4].map((p) => get(
    `https://api.adzuna.com/v1/api/jobs/in/search/${p}?app_id=${id}&app_key=${key}&results_per_page=50&category=it-jobs`)));
  return pages.flatMap((d) => d.results).map((j) => job(`z-${j.id}`, j.title, j.company?.display_name || "Company",
    j.location?.display_name || "India", j.redirect_url, "Adzuna", j.description));
}

export default async function handler(req, res) {
  const tasks = Object.entries(BOARDS).flatMap(([type, names]) =>
    names.map((c) => ({ name: c, run: async () => (await readers[type](c)).filter((j) => INDIA.test(j.location)) })));
  tasks.push({ name: "Adzuna", run: adzuna });

  const results = await Promise.allSettled(tasks.map((t) => t.run()));
  const jobs = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  const sources = tasks.map((t, i) => ({ name: t.name, count: results[i].value?.length || 0 }));

  res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=3600");
  res.status(200).json({ jobs: hideLinks(jobs), sources });
}
