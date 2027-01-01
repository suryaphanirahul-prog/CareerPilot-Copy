export function portalLinks(query) {
  const q = query.trim() || "software developer";
  const e = encodeURIComponent(q);
  const slug = q.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return [
    { name: "LinkedIn", url: `https://www.linkedin.com/jobs/search/?keywords=${e}&location=India` },
    { name: "Naukri", url: `https://www.naukri.com/${slug}-jobs` },
    { name: "Indeed", url: `https://in.indeed.com/jobs?q=${e}&l=India` },
    { name: "Foundit", url: `https://www.foundit.in/srp/results?query=${e}` },
    { name: "Internshala", url: `https://internshala.com/jobs/keywords-${e}/` },
    { name: "Wellfound (startups)", url: "https://wellfound.com/jobs" },
    { name: "Instahyre", url: "https://www.instahyre.com/search-jobs/" },
    { name: "National Career Service", url: "https://www.ncs.gov.in/" },
  ];
}
