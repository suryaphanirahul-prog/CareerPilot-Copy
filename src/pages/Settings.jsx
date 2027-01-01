import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../utils/api";
import "./Pages.css";

export default function Settings() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem("jobportal_theme") || "light");
  const [account, setAccount] = useState(null);
  const [payments, setPayments] = useState([]);
  const [message, setMessage] = useState("");

  const load = () => Promise.all([api("/api/account/me"), api("/api/account/payments")])
    .then(([me, p]) => { setAccount(me); setPayments(p.payments); })
    .catch((e) => setMessage(e.message));

  useEffect(() => { load(); }, []);

  let name = "";
  try { name = JSON.parse(localStorage.getItem("jobportal_account"))?.name || ""; } catch { name = ""; }

  const review = async (id, approve) => {
    try { await api(`/api/account/payments/${id}`, { approve }); await load(); }
    catch (e) { setMessage(e.message); }
  };
  const changeTheme = (t) => { setTheme(t); localStorage.setItem("jobportal_theme", t); };
  const clearResume = () => {
    ["jobportal_resume_text", "jobportal_resume_name", "jobportal_analysis"].forEach((k) => localStorage.removeItem(k));
    setMessage("Resume data removed from this browser.");
  };
  const signOut = () => { localStorage.removeItem("jobportal_user"); navigate("/", { replace: true }); };

  return (
    <div className="simple-page">
      <Link to="/dashboard">← Dashboard</Link>
      <h1>My profile</h1>
      <div className="simple-card">
        {name && <strong>{name}</strong>}
        <span>{localStorage.getItem("jobportal_user")}</span>
        {account && <span>{account.admin ? "Owner: unlimited applies" : `${account.remaining} applies left`}</span>}
        {account && !account.admin && <Link to="/upgrade">Buy more applies</Link>}
        {account?.subscription ? (
          <label>
            <input type="checkbox" checked={account.subscription.emails}
              onChange={(e) => api("/api/account/emails", { on: e.target.checked }).then(load)} />{" "}
            Job alert emails (until {new Date(account.subscription.expires_at).toLocaleDateString("en-IN")})
          </label>
        ) : <Link to="/upgrade?plan=alerts">Get job alerts by email (₹2 for 30 days)</Link>}
        <Link to="/forgot">Change password</Link>
        <label>Jobs page theme{" "}
          <select value={theme} onChange={(e) => changeTheme(e.target.value)}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <button onClick={clearResume}>Remove my resume data</button>
        <button onClick={signOut}>Sign out</button>
        {message && <span role="status">{message}</span>}
      </div>

      <h2>{account?.admin ? "Payments to confirm" : "My payments"}</h2>
      {account?.admin && <p>Approve only after you see the same amount and UTR in your bank or UPI app.</p>}
      {!payments.length && <p>No payments yet.</p>}
      {payments.map((p) => (
        <div className="simple-card" key={p.id}>
          <strong>₹{p.credits} · {p.kind === "subscription" ? "Job alerts" : "Applies"} · UTR {p.utr}</strong>
          <span>{account?.admin && `${p.email} · `}{new Date(p.created_at).toLocaleString("en-IN")} · {p.status}</span>
          {account?.admin && p.status === "pending" && (
            <span>
              <button onClick={() => review(p.id, true)}>Approve</button>{" "}
              <button onClick={() => review(p.id, false)}>Reject</button>
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
