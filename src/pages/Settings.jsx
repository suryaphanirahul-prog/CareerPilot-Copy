import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Pages.css";

export default function Settings() {
  const [theme, setTheme] = useState(localStorage.getItem("jobportal_theme") || "light");
  const [message, setMessage] = useState("");

  const changeTheme = (t) => {
    setTheme(t);
    localStorage.setItem("jobportal_theme", t);
  };
  const clearResume = () => {
    ["jobportal_resume_text", "jobportal_resume_name", "jobportal_analysis"].forEach((k) => localStorage.removeItem(k));
    setMessage("Resume data removed from this browser.");
  };

  return (
    <div className="simple-page">
      <Link to="/dashboard">← Dashboard</Link>
      <h1>Settings</h1>
      <div className="simple-card">
        <span>Signed in as {localStorage.getItem("jobportal_user")}</span>
        <label>Jobs page theme{" "}
          <select value={theme} onChange={(e) => changeTheme(e.target.value)}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <button onClick={clearResume}>Remove my resume data</button>
        {message && <span role="status">{message}</span>}
      </div>
    </div>
  );
}
