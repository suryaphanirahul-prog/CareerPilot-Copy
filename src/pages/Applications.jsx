import React, { useState } from "react";
import { Link } from "react-router-dom";
import { getApplications, setApplications } from "../utils/applications";
import "./Pages.css";

export default function Applications() {
  const [list, setList] = useState(getApplications);
  const update = (next) => { setList(next); setApplications(next); };

  return (
    <div className="simple-page">
      <Link to="/dashboard">← Dashboard</Link>
      <h1>Applications</h1>
      {!list.length && <p>Nothing tracked yet. <Link to="/jobs">Find jobs</Link> and press Save.</p>}
      {list.map((a) => (
        <div className="simple-card" key={a.id}>
          <strong>{a.title}</strong>
          <span>{a.company} · {a.location} · saved {a.date}</span>
          <select value={a.status} onChange={(e) => update(list.map((x) => x.id === a.id ? { ...x, status: e.target.value } : x))}>
            {["Saved", "Applied", "Interview", "Offer", "Rejected"].map((s) => <option key={s}>{s}</option>)}
          </select>
          {a.applyUrl
            ? <a href={a.applyUrl} target="_blank" rel="noopener noreferrer">Open job</a>
            : <Link to="/jobs">Apply from Jobs page</Link>}
          <button onClick={() => update(list.filter((x) => x.id !== a.id))}>Remove</button>
        </div>
      ))}
    </div>
  );
}
