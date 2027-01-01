import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BriefcaseBusiness, Search, ExternalLink, Trash2, LayoutGrid, ListFilter, CheckCircle2, Clock3, CircleDashed } from "lucide-react";
import { getApplications, setApplications } from "../utils/applications";
import "./Pages.css";

const STATUSES = ["Saved", "Applied", "Interview", "Offer", "Rejected"];

export default function Applications() {
  const [list, setList] = useState(getApplications);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [confirmId, setConfirmId] = useState(null);
  const update = (next) => { setList(next); setApplications(next); };
  const filtered = useMemo(() => list.filter((a) =>
    (status === "All" || a.status === status) &&
    [a.title, a.company, a.location].some((v) => String(v || "").toLowerCase().includes(query.toLowerCase()))
  ), [list, query, status]);
  const count = (s) => list.filter((a) => a.status === s).length;
  const iconFor = (s) => s === "Offer" ? <CheckCircle2 size={16}/> : s === "Interview" ? <Clock3 size={16}/> : <CircleDashed size={16}/>;

  return <div className="cp-page">
    <header className="cp-page-top"><Link className="cp-back-link" to="/dashboard"><ArrowLeft size={17}/> Dashboard</Link><span className="cp-page-kicker">CAREER WORKSPACE</span></header>
    <section className="cp-page-heading"><div><span className="cp-page-eyebrow">YOUR JOB SEARCH</span><h1>Applications</h1><p>Keep every opportunity organised, from saved roles to final decisions.</p></div><Link className="cp-primary-link" to="/jobs"><BriefcaseBusiness size={17}/> Find opportunities</Link></section>
    <section className="cp-application-stats">
      {[["Total tracked", list.length, "All your opportunities"],["Applied", count("Applied"), "Applications submitted"],["Interviews", count("Interview"), "Next-step conversations"],["Offers", count("Offer"), "Positive outcomes"]].map(([label,value,sub]) => <article className="cp-mini-stat" key={label}><span>{label}</span><strong>{value}</strong><small>{sub}</small></article>)}
    </section>
    <section className="cp-panel">
      <div className="cp-panel-heading"><div><h2>Application tracker</h2><p>Update a status as your job search progresses.</p></div><span className="cp-count-pill">{filtered.length} roles</span></div>
      <div className="cp-toolbar"><label className="cp-searchbox"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search title, company or location"/></label><label className="cp-filter"><ListFilter size={16}/><select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label></div>
      {filtered.length ? <div className="cp-app-list">{filtered.map(a=><article className="cp-app-row" key={a.id}><div className="cp-company-mark">{(a.company || "C").slice(0,1).toUpperCase()}</div><div className="cp-app-main"><h3>{a.title || "Untitled role"}</h3><p>{a.company || "Company not specified"}{a.location ? ` · ${a.location}` : ""}</p><small>Added {a.date || "date unavailable"}</small></div><label className="cp-status-select"><span>Status</span><select value={a.status || "Saved"} onChange={e=>update(list.map(x=>x.id===a.id?{...x,status:e.target.value}:x))}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label>{a.applyUrl && <a className="cp-icon-action" href={a.applyUrl} target="_blank" rel="noopener noreferrer" aria-label="Open job"><ExternalLink size={18}/></a>}<button className="cp-icon-action danger" onClick={()=>setConfirmId(a.id)} aria-label="Remove application"><Trash2 size={18}/></button></article>)}</div> : <div className="cp-empty"><div><BriefcaseBusiness size={25}/></div><h3>{list.length ? "No matching applications" : "Your tracker is ready"}</h3><p>{list.length ? "Try another search or status filter." : "Save a role from Matched Jobs and it will appear here."}</p>{!list.length && <Link to="/jobs" className="cp-primary-link">Explore jobs</Link>}</div>}
    </section>
    {confirmId && <div className="cp-modal-backdrop" role="presentation" onClick={()=>setConfirmId(null)}><div className="cp-confirm-modal" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><h3>Remove this role?</h3><p>This will remove it from your application tracker on this browser.</p><div><button className="cp-secondary-btn" onClick={()=>setConfirmId(null)}>Keep it</button><button className="cp-danger-btn" onClick={()=>{update(list.filter(a=>a.id!==confirmId));setConfirmId(null);}}>Remove role</button></div></div></div>}
  </div>;
}
