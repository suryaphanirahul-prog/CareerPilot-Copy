const KEY = () => `jobportal_applications_${localStorage.getItem("jobportal_user")}`;

export function getApplications() {
  try { return JSON.parse(localStorage.getItem(KEY()) || "[]"); } catch { return []; }
}
export function setApplications(list) {
  localStorage.setItem(KEY(), JSON.stringify(list));
}
export const isSaved = (job) => getApplications().some((a) => a.id === job.id);
export function saveApplication(job, status) {
  if (isSaved(job)) return;
  const { id, title, company, location, applyUrl } = job;
  setApplications([{ id, title, company, location, applyUrl, status, date: new Date().toLocaleDateString("en-IN") }, ...getApplications()]);
}
