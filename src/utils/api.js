export async function api(url, body) {
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("jobportal_token")}`,
    },
    body: body && JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    localStorage.removeItem("jobportal_user");
    window.location.assign("/");
  }
  if (!response.ok) {
    throw Object.assign(new Error(data.message || "Something went wrong."), { status: response.status });
  }
  return data;
}
