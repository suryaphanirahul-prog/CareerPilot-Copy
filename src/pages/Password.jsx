import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../utils/api";
import "./Pages.css";

function Form({ title, type, label, button, submit }) {
  const [value, setValue] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { setMessage((await submit(value)).message); } catch (err) { setMessage(err.message); }
    setBusy(false);
  };

  return (
    <div className="simple-page">
      <h1>{title}</h1>
      <form className="simple-card" onSubmit={send}>
        <label htmlFor="value">{label}</label>
        <input id="value" type={type} value={value} minLength={type === "password" ? 8 : undefined}
          onChange={(e) => setValue(e.target.value)} required />
        <button disabled={busy}>{busy ? "Please wait..." : button}</button>
        {message && <p role="status">{message}</p>}
      </form>
      <Link to="/">← Back to sign in</Link>
    </div>
  );
}

export const ForgotPassword = () => (
  <Form title="Forgot password" type="email" label="Your account email" button="Email me a reset link"
    submit={(email) => api("/api/auth/forgot", { email })} />
);

export function ResetPassword() {
  const [params] = useSearchParams();
  return (
    <Form title="Set a new password" type="password" label="New password (8+ characters)" button="Change password"
      submit={(password) => api("/api/auth/reset", { token: params.get("token"), password })} />
  );
}
