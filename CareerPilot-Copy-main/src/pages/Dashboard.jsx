
import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  FileText,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  UploadCloud,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  Sparkles,
  Target,
  TrendingUp,
  Menu,
  X,
  ChevronRight
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { extractResumeText } from "../utils/resumeParser";
import { analyzeResume } from "../utils/atsAnalyzer";
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();

  const email = localStorage.getItem("jobportal_user");

  const [resume, setResume] = useState(null);
  const [resumeVersions, setResumeVersions] = useState([]);
  const [accountRole, setAccountRole] = useState(() => { try { return JSON.parse(localStorage.getItem("jobportal_user_data")||"{}").role || "user"; } catch { return "user"; } });
  const [mobileMenu, setMobileMenu] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [analysis, setAnalysis] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("jobportal_analysis") || "null"
      );
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const token=localStorage.getItem("jobportal_token");
    if(!token) return;
    fetch(`${import.meta.env.VITE_API_URL || ""}/api/account/profile`,{headers:{Authorization:`Bearer ${token}`}}).then(r=>r.ok?r.json():null).then(d=>{
      if(d?.user){setAccountRole(d.user.role||"user");localStorage.setItem("jobportal_user_data",JSON.stringify(d.user));if(d.user.role === "admin") navigate("/admin",{replace:true});}
    }).catch(()=>{});
    fetch(`${import.meta.env.VITE_API_URL || ""}/api/account/resumes`,{headers:{Authorization:`Bearer ${token}`}}).then(r=>r.ok?r.json():null).then(d=>{
      const list=d?.resumes||[];setResumeVersions(list);if(list[0])localStorage.setItem("jobportal_resume_name",list[0].file_name);
    }).catch(()=>{});
  },[]);

  // Protect dashboard
  useEffect(() => {
    if (!email) {
      navigate("/", { replace: true });
    }
  }, [email, navigate]);

  // Get user details
  let account = null;

  try {
    account = JSON.parse(
      localStorage.getItem("jobportal_account") || "null"
    );
  } catch {
    account = null;
  }

  const userName =
    account?.email?.toLowerCase() === email?.toLowerCase()
      ? account.name
      : "User";

  const resumeName =
    resume?.name ||
    localStorage.getItem("jobportal_resume_name");

  // Resume upload and ATS analysis
  const handleUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");

    if (!/\.(pdf|docx)$/i.test(file.name)) {
      setError("Please upload a PDF or DOCX file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setResume(file);
    setAnalysis(null);
    setLoading(true);

    try {
      const extractedText = await extractResumeText(file);

      if (!extractedText || !extractedText.trim()) {
        throw new Error(
          "No readable text found in your resume."
        );
      }

      const result = analyzeResume(extractedText);

      if (
        !result ||
        typeof result.score !== "number" ||
        !Array.isArray(result.matchedSkills) ||
        !Array.isArray(result.missingSkills)
      ) {
        throw new Error(
          "Invalid analysis result. Please try again."
        );
      }

      localStorage.setItem(
        "jobportal_resume_text",
        extractedText
      );

      localStorage.setItem(
        "jobportal_analysis",
        JSON.stringify(result)
      );

      localStorage.setItem(
        "jobportal_resume_name",
        file.name
      );
      const token=localStorage.getItem("jobportal_token");
      const base64=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(",")[1]);reader.onerror=reject;reader.readAsDataURL(file);});
      const saved=await fetch(`${import.meta.env.VITE_API_URL || ""}/api/account/resumes`,{method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify({fileName:file.name,mimeType:file.type|| (file.name.toLowerCase().endsWith('.pdf')?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),data:base64})});
      const savedData=await saved.json();if(!saved.ok)throw new Error(savedData.message||"Resume could not be saved to your account.");
      setResumeVersions(current=>[savedData.resume,...current]);
      setAnalysis(result);

    } catch (err) {
      setError(
        err.message || "Unable to analyze your resume."
      );
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("jobportal_user");
    navigate("/", { replace: true });
  };

  if (!email) return null;

  const matchedCount = analysis?.matchedSkills?.length || 0;
  const missingCount = analysis?.missingSkills?.length || 0;

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "My Resume", icon: FileText, path: "/dashboard" },
    { label: "Matched Jobs", icon: BriefcaseBusiness, path: "/jobs" },
    { label: "Applications", icon: ChartNoAxesCombined, path: "/applications" },
    { label: "Settings", icon: Settings, path: "/settings" }
  ];

  const score = analysis
    ? Math.max(0, Math.min(100, analysis.score))
    : 0;

  return (
    <div className="cp-layout">

      {/* MOBILE OVERLAY */}
      {mobileMenu && (
        <div
          className="cp-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`cp-sidebar ${
          mobileMenu ? "cp-sidebar-open" : ""
        }`}
      >

        <div className="cp-brand">
          <div className="cp-brand-icon">
            <Sparkles size={23} />
          </div>

          <span>
            Career<span>Pilot</span>
          </span>

          <button
            className="cp-close-menu"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>

        <div className="cp-workspace">
          <span className="cp-workspace-dot" />
          PERSONAL WORKSPACE
        </div>

        <p className="cp-nav-heading">MENU</p>

        <nav className="cp-navigation">
          {navItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`cp-nav-item ${
                  index === 0 ? "active" : ""
                }`}
                onClick={() => {
                  setMobileMenu(false);

                  if (index !== 0) {
                    navigate(item.path);
                  }
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {index === 2 && (
                  <span className="cp-new-dot" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="cp-sidebar-bottom">

          <div className="cp-sidebar-tip">
            <div className="cp-tip-icon">
              <Target size={21} />
            </div>

            <h4>Your next opportunity awaits.</h4>

            <p>
              Keep your resume updated to discover
              better opportunities.
            </p>

            <button onClick={() => navigate("/jobs")}>
              Explore jobs <ArrowUpRight size={15} />
            </button>
          </div>

          <button className="cp-logout" onClick={logout}>
            <LogOut size={19} />
            Sign out
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="cp-main">

        {/* TOP NAVBAR */}
        <header className="cp-topbar">

          <div className="cp-topbar-left">

            <button
              className="cp-menu-button"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu />
            </button>

            <div>
              <span className="cp-breadcrumb">
                Workspace /
              </span>

              <strong> Dashboard</strong>
            </div>

          </div>

          <div className="cp-topbar-right">

            <div className="cp-profile">

              <div className="cp-avatar">
                {(userName || "U")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <strong>{userName}</strong>
                <small>{accountRole === "admin" ? "Administrator" : "Personal Account"}</small>
              </div>
              {accountRole === "admin" && <span className="role-pill admin">ADMIN</span>}

            </div>

          </div>
        </header>

        <div className="cp-content">

          {/* WELCOME BANNER */}
          <section className="cp-welcome">

            <div className="cp-welcome-content">

              <div className="cp-welcome-tag">
                <Sparkles size={14} />
                YOUR CAREER JOURNEY
              </div>

              <h1>
                Good to see you, {userName}! 👋
              </h1>

              <p>
                Your next big career opportunity starts here.
                Let's make your profile stand out.
              </p>

              <button
                className="cp-welcome-button"
                onClick={() => navigate("/jobs")}
              >
                Discover opportunities
                <ArrowUpRight size={18} />
              </button>

            </div>

            <div className="cp-welcome-art">

              <div className="cp-art-circle cp-circle-one" />
              <div className="cp-art-circle cp-circle-two" />

              <div className="cp-art-card">
                <TrendingUp size={27} />
                <strong>Career Growth</strong>
                <span>One step closer to success</span>
              </div>

              <Sparkles
                className="cp-art-sparkle"
                size={30}
              />

            </div>
          </section>

          {/* OVERVIEW */}
          <div className="cp-section-heading">

            <div>
              <h2>Your overview</h2>
              <p>
                Track your job search progress at a glance.
              </p>
            </div>

          </div>

          {/* STATISTICS */}
          <section className="cp-stats-grid">

            <div className="cp-stat-card">

              <div className="cp-stat-top">
                <div className="cp-stat-icon blue">
                  <FileText size={22} />
                </div>

                <span className="cp-stat-label">
                  RESUME STATUS
                </span>
              </div>

              <h3>
                {resumeName ? "Uploaded" : "Not uploaded"}
              </h3>

              <p>
                {resumeName
                  ? "Your resume is ready for analysis."
                  : "Upload your resume to get started."}
              </p>

              <div className="cp-stat-bottom">
                <span
                  className={
                    resumeName
                      ? "cp-status-success"
                      : "cp-status-pending"
                  }
                >
                  {resumeName ? (
                    <CheckCircle size={15} />
                  ) : (
                    <AlertCircle size={15} />
                  )}

                  {resumeName
                    ? "Profile started"
                    : "Action required"}
                </span>
              </div>

            </div>

            <div className="cp-stat-card">

              <div className="cp-stat-top">
                <div className="cp-stat-icon purple">
                  <Target size={22} />
                </div>

                <span className="cp-stat-label">
                  ATS SCORE
                </span>
              </div>

              <h3>
                {analysis ? `${analysis.score}%` : "--"}
              </h3>

              <p>
                Your current resume skills coverage.
              </p>

              <div className="cp-stat-bottom">
                <span className="cp-status-neutral">
                  <ChartNoAxesCombined size={15} />
                  {analysis
                    ? "Analysis completed"
                    : "Awaiting analysis"}
                </span>
              </div>

            </div>

            <div className="cp-stat-card">

              <div className="cp-stat-top">
                <div className="cp-stat-icon green">
                  <BriefcaseBusiness size={22} />
                </div>

                <span className="cp-stat-label">
                  MATCHED SKILLS
                </span>
              </div>

              <h3>
                {analysis ? matchedCount : "--"}
              </h3>

              <p>
                Skills identified in your resume.
              </p>

              <div className="cp-stat-bottom">
                <span className="cp-status-success">
                  <CheckCircle size={15} />
                  {analysis
                    ? "Skills identified"
                    : "Upload to discover"}
                </span>
              </div>

            </div>

          </section>

          {/* RESUME AND OPPORTUNITIES */}
          <div className="cp-section-heading cp-heading-spaced">

            <div>
              <h2>Resume & opportunities</h2>
              <p>
                Improve your profile and find your next role.
              </p>
            </div>

          </div>

          <section className="cp-feature-grid">

            {/* RESUME UPLOAD */}
            <div className="cp-panel cp-upload-panel">

              <div className="cp-panel-heading">

                <div>
                  <h3>Resume Analyzer</h3>
                  <p>Get insights into your resume.</p>
                </div>

                <div className="cp-panel-icon">
                  <UploadCloud size={22} />
                </div>

              </div>

              <label className="cp-dropzone">

                <div className="cp-upload-icon">
                  <UploadCloud size={28} />
                </div>

                <strong>
                  {loading
                    ? "Analyzing your resume..."
                    : "Upload your resume"}
                </strong>

                <span>
                  Drag and drop your file or click to browse
                </span>

                <small>
                  PDF or DOCX · Maximum 5 MB
                </small>

                <input
                  type="file"
                  accept=".pdf,.docx"
                  hidden
                  disabled={loading}
                  onChange={handleUpload}
                />

                <span className="cp-browse-button">
                  {loading
                    ? "Please wait..."
                    : "Choose file"}
                </span>

              </label>

              {resumeName && (
                <div className="cp-uploaded-file">

                  <FileText size={20} />

                  <div>
                    <strong>{resumeName}</strong>
                    <small>{resumeVersions.length || 1} saved version(s) · previous files are kept in Settings</small>
                  </div>

                  <CheckCircle
                    size={19}
                    className="cp-file-check"
                  />

                </div>
              )}

              {error && (
                <div className="cp-error">
                  <AlertCircle size={17} />
                  {error}
                </div>
              )}

            </div>

            {/* ATS SCORE */}
            <div className="cp-panel cp-score-panel">

              <div className="cp-panel-heading">

                <div>
                  <h3>ATS Compatibility</h3>
                  <p>Resume skills coverage score.</p>
                </div>

                <div className="cp-panel-icon purple">
                  <ChartNoAxesCombined size={22} />
                </div>

              </div>

              <div className="cp-score-content">

                <div
                  className="cp-score-circle"
                  style={{
                    "--score": `${score}%`
                  }}
                >

                  <div className="cp-score-inner">
                    <strong>
                      {analysis
                        ? `${analysis.score}%`
                        : "--"}
                    </strong>

                    <span>ATS SCORE</span>
                  </div>

                </div>

                <div className="cp-score-description">

                  <strong>
                    {analysis
                      ? "Analysis complete!"
                      : "Ready to analyze?"}
                  </strong>

                  <p>
                    {analysis
                      ? "Your resume has been evaluated using your configured skills dictionary."
                      : "Upload your resume to discover your current skills coverage."}
                  </p>

                </div>

              </div>

              <div className="cp-score-footer">

                <span>
                  Matched: <strong>{matchedCount}</strong>
                </span>

                <span>
                  Missing: <strong>{missingCount}</strong>
                </span>

              </div>

            </div>

          </section>

          {/* MATCHED JOBS */}
          <section className="cp-jobs-banner">

            <div className="cp-jobs-icon">
              <BriefcaseBusiness size={25} />
            </div>

            <div className="cp-jobs-text">
              <h3>
                Find jobs that match your skills
              </h3>

              <p>
                Explore relevant opportunities based on your
                resume and professional profile.
              </p>
            </div>

            <button onClick={() => navigate("/jobs")}>
              Explore jobs
              <ChevronRight size={18} />
            </button>

          </section>

          {/* SKILLS ANALYSIS */}
          {analysis && (
            <section className="cp-panel cp-analysis-panel">

              <div className="cp-panel-heading">

                <div>
                  <h3>Skills Analysis</h3>
                  <p>
                    Understand your resume's skill coverage.
                  </p>
                </div>

                <span className="cp-analysis-badge">
                  <Sparkles size={14} />
                  AI-style insights
                </span>

              </div>

              <div className="cp-skills-grid">

                {/* MATCHED SKILLS */}
                <div className="cp-skill-column">

                  <h4>
                    <CheckCircle size={18} />
                    Matched Skills ({matchedCount})
                  </h4>

                  <div className="cp-skill-list">

                    {analysis.matchedSkills.length > 0 ? (
                      analysis.matchedSkills.map((skill) => (
                        <span
                          className="cp-skill matched"
                          key={skill}
                        >
                          <CheckCircle size={14} />
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p>No matched skills identified.</p>
                    )}

                  </div>

                </div>

                {/* MISSING SKILLS */}
                <div className="cp-skill-column">

                  <h4>
                    <AlertCircle size={18} />
                    Missing Skills ({missingCount})
                  </h4>

                  <div className="cp-skill-list">

                    {analysis.missingSkills.length > 0 ? (
                      analysis.missingSkills.map((skill) => (
                        <span
                          className="cp-skill missing"
                          key={skill}
                        >
                          <AlertCircle size={14} />
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p>No missing skills identified.</p>
                    )}

                  </div>

                </div>

              </div>

              <p className="cp-disclaimer">
                This is a preliminary skills-coverage score
                based on your configured technology dictionary.
                It is not a validated ATS ranking or a
                job-specific compatibility score.
              </p>

            </section>
          )}

          {/* FOOTER */}
          <footer className="cp-footer">

            <span>
              © 2026 CareerPilot. Built for your next opportunity.
            </span>

            <span>
              Made with <Sparkles size={13} /> for your career.
            </span>

          </footer>

        </div>
      </main>
    </div>
  );
}
