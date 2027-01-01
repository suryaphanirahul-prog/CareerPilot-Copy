import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import QRCode from "qrcode";
import { api } from "../utils/api";
import "./Pages.css";

export default function Upgrade() {
  const [account, setAccount] = useState(null);
  const [credits, setCredits] = useState(10);
  const [qr, setQr] = useState("");
  const [utr, setUtr] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    api("/api/account/me").then(setAccount).catch((e) => setMessage(e.message));
  }, []);

  const link = account?.upiId
    ? `upi://pay?pa=${encodeURIComponent(account.upiId)}&pn=${encodeURIComponent(account.upiName)}&am=${credits}.00&cu=INR&tn=CareerPilot`
    : "";

  useEffect(() => {
    if (link) QRCode.toDataURL(link, { width: 240 }).then(setQr);
  }, [link]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      setMessage((await api("/api/account/payments", { credits, utr })).message);
      setUtr("");
    } catch (err) { setMessage(err.message); }
  };

  return (
    <div className="simple-page">
      <Link to="/jobs">← Jobs</Link>
      <h1>Get more applies</h1>
      {account && <p>You have {account.remaining} applies left. Each job costs ₹1.</p>}
      {account && !account.upiId && <p role="alert">Payments are not set up yet.</p>}
      {link && (
        <div className="simple-card">
          <label>1. Choose{" "}
            <select value={credits} onChange={(e) => setCredits(Number(e.target.value))}>
              {account.packs.map((p) => <option key={p} value={p}>{p} jobs - ₹{p}</option>)}
            </select>
          </label>
          <span>2. Scan with any UPI app, or pay to <strong>{account.upiId}</strong></span>
          {qr && <img src={qr} alt={`UPI QR code for ₹${credits}`} width="240" height="240" />}
          <a href={link}>Open my UPI app (on phone)</a>
          <form onSubmit={submit}>
            <label htmlFor="utr">3. Enter the 12-digit UTR / reference number</label><br />
            <input id="utr" inputMode="numeric" pattern="\d{12}" maxLength={12} value={utr}
              onChange={(e) => setUtr(e.target.value)} required />{" "}
            <button>I have paid</button>
          </form>
        </div>
      )}
      {message && <p role="status">{message}</p>}
    </div>
  );
}
