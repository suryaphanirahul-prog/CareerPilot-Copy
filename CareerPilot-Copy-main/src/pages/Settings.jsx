import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, UserRound, Palette, BellRing, ShieldCheck, FileText, Sun, Moon, Save, Trash2, CheckCircle2 } from "lucide-react";
import "./Pages.css";

export default function Settings() {
  const email = localStorage.getItem("jobportal_user") || "";
  let account = {};
  try { account = JSON.parse(localStorage.getItem("jobportal_account") || "{}"); } catch { account = {}; }
  const [theme, setTheme] = useState(localStorage.getItem("careerpilot_theme") || localStorage.getItem("jobportal_theme") || "light");
  const [scanFrequency, setScanFrequency] = useState(localStorage.getItem("careerpilot_scan_frequency") || "6");
  const [applicationMode, setApplicationMode] = useState(localStorage.getItem("careerpilot_application_mode") || "approval");
  const [emailProvider, setEmailProvider] = useState(localStorage.getItem("careerpilot_email_provider") || "both");
  const [message, setMessage] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const save = () => {
    localStorage.setItem("careerpilot_theme", theme);
    localStorage.setItem("jobportal_theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("careerpilot_scan_frequency", scanFrequency);
    localStorage.setItem("careerpilot_application_mode", applicationMode);
    localStorage.setItem("careerpilot_email_provider", emailProvider);
    setMessage("Your preferences have been saved in this browser.");
  };
  const clearResume = () => {
    ["jobportal_resume_text", "jobportal_resume_name", "jobportal_analysis"].forEach(k=>localStorage.removeItem(k));
    setMessage("Resume data removed from this browser.");
    setConfirmClear(false);
  };
  return <div className="cp-page">
    <header className="cp-page-top"><Link className="cp-back-link" to="/dashboard"><ArrowLeft size={17}/> Dashboard</Link><span className="cp-page-kicker">PREFERENCES & ACCOUNT</span></header>
    <section className="cp-page-heading"><div><span className="cp-page-eyebrow">MAKE IT YOURS</span><h1>Settings</h1><p>Manage your profile, job discovery preferences and privacy controls.</p></div></section>
    <section className="cp-settings-layout">
      <div className="cp-settings-main">
        <article className="cp-panel cp-setting-card"><div className="cp-setting-title"><div className="cp-setting-icon"><UserRound size={19}/></div><div><h2>Profile</h2><p>Your CareerPilot account details.</p></div></div><div className="cp-profile-summary"><div className="cp-large-avatar">{(account.name || email || "U").slice(0,1).toUpperCase()}</div><div><strong>{account.name || "CareerPilot user"}</strong><span>{email}</span><small>Personal workspace</small></div></div><div className="cp-readonly-note"><ShieldCheck size={17}/> Account details are managed by your sign-in account.</div></article>
        <article className="cp-panel cp-setting-card"><div className="cp-setting-title"><div className="cp-setting-icon"><Palette size={19}/></div><div><h2>Appearance</h2><p>Choose the look that feels comfortable.</p></div></div><div className="cp-choice-row"><button className={`cp-theme-choice ${theme==="light"?"selected":""}`} onClick={()=>setTheme("light")}><Sun size={20}/><span><b>Light</b><small>Bright and clean</small></span></button><button className={`cp-theme-choice ${theme==="dark"?"selected":""}`} onClick={()=>setTheme("dark")}><Moon size={20}/><span><b>Dark</b><small>Easy on the eyes</small></span></button></div></article>
        <article className="cp-panel cp-setting-card"><div className="cp-setting-title"><div className="cp-setting-icon"><BellRing size={19}/></div><div><h2>Job discovery & automation</h2><p>Set your preferred scanning and application workflow.</p></div></div><div className="cp-setting-fields"><label>Job scan frequency<select value={scanFrequency} onChange={e=>setScanFrequency(e.target.value)}><option value="6">Every 6 hours</option><option value="12">Every 12 hours</option><option value="24">Once a day</option><option value="manual">Manual only</option></select><small>Preference only — a scheduled scanner must be configured on the backend to run automatically.</small></label><label>Application mode<select value={applicationMode} onChange={e=>setApplicationMode(e.target.value)}><option value="approval">Ask for approval before applying</option><option value="manual">Manual applications only</option></select></label><label>Email provider<select value={emailProvider} onChange={e=>setEmailProvider(e.target.value)}><option value="both">Gmail and Outlook</option><option value="gmail">Gmail</option><option value="outlook">Outlook</option></select><small>Selection is saved as a preference; no mailbox is connected by this setting.</small></label></div></article>
        <article className="cp-panel cp-setting-card"><div className="cp-setting-title"><div className="cp-setting-icon"><FileText size={19}/></div><div><h2>Resume data</h2><p>Remove locally stored resume information.</p></div></div><p className="cp-setting-description">This clears the resume text, file name and latest analysis stored in this browser. It does not delete a file from your computer.</p><button className="cp-danger-outline" onClick={()=>setConfirmClear(true)}><Trash2 size={16}/> Clear resume data</button></article>
        <div className="cp-settings-footer"><button className="cp-primary-link" onClick={save}><Save size={17}/> Save preferences</button>{message && <span className="cp-save-message" role="status"><CheckCircle2 size={16}/>{message}</span>}</div>
      </div>
      <aside className="cp-settings-aside"><div className="cp-aside-symbol"><ShieldCheck size={24}/></div><h3>Your account, your control</h3><p>CareerPilot keeps these settings in your browser. Backend scheduling, connected email and administrator permissions require server-side setup.</p><Link to="/applications">Go to application tracker →</Link></aside>
    </section>
    {confirmClear && <div className="cp-modal-backdrop" onClick={()=>setConfirmClear(false)}><div className="cp-confirm-modal" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><h3>Clear resume data?</h3><p>Your locally stored resume text and analysis will be removed. You can upload your resume again later.</p><div><button className="cp-secondary-btn" onClick={()=>setConfirmClear(false)}>Cancel</button><button className="cp-danger-btn" onClick={clearResume}>Clear data</button></div></div></div>}
  </div>;
}
