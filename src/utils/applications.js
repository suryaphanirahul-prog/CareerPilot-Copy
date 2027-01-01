const KEY = () => `jobportal_applications_${localStorage.getItem("jobportal_user")}`;

export function getApplications() {
  try { return JSON.parse(localStorage.getItem(KEY()) || "[]"); } catch { return []; }
}
export function setApplications(list) {
  localStorage.setItem(KEY(), JSON.stringify(list));
}
export const isSaved = (job) => getApplications().some((a) => a.id === job.id);
export function saveApplication(job, status, applyUrl) {
  const { id, title, company, location } = job;
  const list = getApplications();
  const old = list.find((a) => a.id === id);
  const entry = {
    ...(old || { id, title, company, location, date: new Date().toLocaleDateString("en-IN") }),
    status: applyUrl || !old ? status : old.status,
    applyUrl: applyUrl || old?.applyUrl,
  };
  setApplications([entry, ...list.filter((a) => a.id !== id)]);
}
