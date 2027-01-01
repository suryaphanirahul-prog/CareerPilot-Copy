
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  ExternalLink,
  SlidersHorizontal,
  Moon,
  Sun,
  ArrowLeft,
  Sparkles,
  Building2,
  Clock3,
  Wallet,
  CheckCircle2,
  XCircle,
  X,
  Filter,
  RotateCcw,
  TrendingUp,
  FileText,
  Zap,
  ChevronDown,
  LayoutGrid,
  SearchX
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { portalLinks } from "../data/portals";
import { isSaved, saveApplication } from "../utils/applications";
import { api } from "../utils/api";
import { matchJobs } from "../utils/jobMatcher";
import "./Jobs.css";

const RESUME_KEY = "jobportal_resume_text";
const THEME_KEY = "jobportal_theme";

export default function Jobs() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All");
  const [workMode, setWorkMode] = useState("All");
  const [minMatch, setMinMatch] = useState("0");
  const [sortBy, setSortBy] = useState("match");
  const [showFilters, setShowFilters] = useState(false);

  const [theme, setTheme] = useState(
    () => localStorage.getItem(THEME_KEY) || "light"
  );

  const [jobs, setJobs] = useState([]);
  const [feed, setFeed] = useState({ loading: true, error: "", sources: [] });
  const [limit, setLimit] = useState(30);
  const [, setTick] = useState(0);

  useEffect(() => {
    const load = (url) => fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("unavailable"))));

    const refresh = () => Promise.allSettled([load("/api/jobs"), load("/api/jobspipe")]).then((results) => {
      const ok = results.filter((r) => r.status === "fulfilled").map((r) => r.value);
      setJobs(ok.flatMap((d) => d.jobs));
      setFeed({
        loading: false,
        error: ok.length ? "" : "Job feed is unavailable.",
        sources: ok.flatMap((d) => d.sources),
      });
    });

    refresh();
    const timer = setInterval(refresh, 6 * 60 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  const [account, setAccount] = useState(null);
  const [applyError, setApplyError] = useState("");

  useEffect(() => {
    api("/api/account/me").then(setAccount).catch((e) => setApplyError(e.message));
  }, []);

  const apply = async (job) => {
    setApplyError("");
    // Open the tab during the click so the browser does not block it.
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    try {
      const { url, remaining } = await api("/api/account/unlock", { token: job.applyToken });
      saveApplication(job, "Applied", url);
      setAccount((a) => a && { ...a, remaining });
      if (tab) tab.location.href = url;
      else window.location.href = url;
    } catch (e) {
      tab?.close();
      if (e.status === 402) navigate("/upgrade");
      else setApplyError(e.message);
    }
  };

  const track = (job, status) => {
    saveApplication(job, status);
    setTick((n) => n + 1);
  };

  const resumeText = localStorage.getItem(RESUME_KEY) || "";

  const hasResume = resumeText.trim().length > 0;

  const matchedJobs = useMemo(() => {
    if (!Array.isArray(jobs)) return [];

    if (!hasResume) {
      return jobs.map((job) => ({
        ...job,
        matchScore: 0,
        matchedSkills: [],
        missingSkills: job.skills || []
      }));
    }

    const results = matchJobs(resumeText, jobs);
    return Array.isArray(results) ? results : [];
  }, [resumeText, jobs]);

  const locations = useMemo(
    () => [
      "All",
      ...new Set(
        jobs.map((job) => job.location).filter(Boolean)
      )
    ],
    [jobs]
  );

  const workModes = useMemo(
    () => [
      "All",
      ...new Set(
        jobs.map((job) => job.workMode).filter(Boolean)
      )
    ],
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    let result = matchedJobs.filter((job) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        [
          job.title,
          job.company,
          job.location,
          job.workMode,
          ...(job.skills || [])
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query)
          );

      const matchesLocation =
        location === "All" || job.location === location;

      const matchesWorkMode =
        workMode === "All" || job.workMode === workMode;

      const matchesScore =
        Number(job.matchScore || 0) >= Number(minMatch);

      return (
        matchesSearch &&
        matchesLocation &&
        matchesWorkMode &&
        matchesScore
      );
    });

    result = [...result];

    if (sortBy === "match") {
      result.sort(
        (a, b) => (b.matchScore || 0) - (a.matchScore || 0)
      );
    } else if (sortBy === "title") {
      result.sort((a, b) =>
        (a.title || "").localeCompare(b.title || "")
      );
    } else if (sortBy === "company") {
      result.sort((a, b) =>
        (a.company || "").localeCompare(b.company || "")
      );
    }

    return result;
  }, [
    matchedJobs,
    search,
    location,
    workMode,
    minMatch,
    sortBy
  ]);

  const averageMatch = useMemo(() => {
    if (!filteredJobs.length || !hasResume) return 0;

    return Math.round(
      filteredJobs.reduce(
        (total, job) => total + Number(job.matchScore || 0),
        0
      ) / filteredJobs.length
    );
  }, [filteredJobs, hasResume]);

  const activeFilters =
    location !== "All" ||
    workMode !== "All" ||
    minMatch !== "0";

  const clearFilters = () => {
    setSearch("");
    setLocation("All");
    setWorkMode("All");
    setMinMatch("0");
    setSortBy("match");
  };

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem(THEME_KEY, nextTheme);
  };

  return (
    <div className="jobs-page" data-theme={theme}>
      {/* NAVBAR */}

      <nav className="jobs-navbar">
        <div className="jobs-brand">
          <div className="jobs-brand-icon">
            <Zap size={21} />
          </div>

          <span>
            Career<span className="brand-highlight">Match</span>
          </span>
        </div>

        <div className="jobs-nav-actions">
          <button
            className="jobs-nav-link"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft size={16} />
            <span>Dashboard</span>
          </button>

          <button
            className="jobs-theme-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title="Toggle theme"
          >
            {theme === "light" ? (
              <Moon size={18} />
            ) : (
              <Sun size={18} />
            )}
          </button>
        </div>
      </nav>

      <main className="jobs-container">

        {/* HERO */}

        <section className="jobs-hero">
          <div className="jobs-hero-content">
            <div className="jobs-eyebrow">
              <Sparkles size={14} />
              SMART JOB DISCOVERY
            </div>

            <h1>
              Discover your next
              <span> career opportunity.</span>
            </h1>

            <p>
              Explore opportunities that align with your skills,
              experience and career goals. Let your resume do the
              matching.
            </p>

            <div className="jobs-hero-points">
              <span>
                <CheckCircle2 size={15} />
                Resume-based matching
              </span>

              <span>
                <CheckCircle2 size={15} />
                Skill gap analysis
              </span>
            </div>
          </div>

          <div className="jobs-hero-visual">
            <div className="hero-orbit orbit-one"></div>
            <div className="hero-orbit orbit-two"></div>

            <div className="hero-glass-card">
              <div className="hero-card-icon">
                <TrendingUp size={27} />
              </div>

              <span className="hero-card-label">
                Your career match
              </span>

              <strong>
                {hasResume ? `${averageMatch}%` : "--"}
              </strong>

              <span className="hero-card-caption">
                {hasResume
                  ? "Average match score"
                  : "Upload your resume"}
              </span>

              <div className="hero-progress">
                <span
                  style={{ width: `${averageMatch}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* STATISTICS */}

        <section className="jobs-stats">
          <div className="jobs-stat-card">
            <div className="jobs-stat-icon purple">
              <BriefcaseBusiness size={21} />
            </div>

            <div>
              <span>Total opportunities</span>
              <strong>{jobs.length}</strong>
              <small>Available in your job feed</small>
            </div>
          </div>

          <div className="jobs-stat-card">
            <div className="jobs-stat-icon green">
              <CheckCircle2 size={21} />
            </div>

            <div>
              <span>Matching opportunities</span>
              <strong>{filteredJobs.length}</strong>
              <small>Based on current filters</small>
            </div>
          </div>

          <div className="jobs-stat-card">
            <div className="jobs-stat-icon blue">
              <TrendingUp size={21} />
            </div>

            <div>
              <span>Average match score</span>
              <strong>{hasResume ? `${averageMatch}%` : "--"}</strong>
              <small>Across filtered opportunities</small>
            </div>
          </div>
        </section>

        {/* SEARCH */}

        <section className="jobs-search-section">
          <div className="jobs-search-heading">
            <div>
              <h2>Find your perfect role</h2>
              <p>Search company career boards, or open the same search on job portals.</p>
            </div>

            <div className="jobs-search-label">
              <Sparkles size={14} />
              AI-powered matching
            </div>
          </div>

          <div className="jobs-search-panel">
            <div className="jobs-search-input">
              <Search size={20} />

              <input
                type="text"
                placeholder="Job title, company or skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button
                  className="jobs-clear-search"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={17} />
                </button>
              )}
            </div>

            <button
              className={`jobs-filter-toggle ${
                showFilters ? "active" : ""
              }`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal size={17} />
              Filters

              {activeFilters && (
                <span className="filter-dot"></span>
              )}
            </button>

            <button
              className="jobs-search-button"
              onClick={() => setShowFilters(true)}
            >
              <Search size={17} />
              Search Jobs
            </button>
          </div>

          <p className="portal-links">
            Also search on:{" "}
            {portalLinks(search).map((p) => (
              <a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer">{p.name}</a>
            ))}
          </p>

          {feed.loading && <p>Loading live jobs...</p>}
          {feed.error && <p role="alert">{feed.error} Use the portal links above.</p>}
          {!feed.loading && !feed.error && (
            <p>Loaded from: {feed.sources.filter((s) => s.count).map((s) => `${s.name} (${s.count})`).join(", ") || "no sources responded"}</p>
          )}

          {/* FILTERS */}

          <div
            className={`jobs-filter-panel ${
              showFilters ? "filters-open" : ""
            }`}
          >
            <div className="jobs-filter-heading">
              <div>
                <Filter size={17} />
                <strong>Refine your search</strong>
              </div>

              <button
                className="clear-filters"
                onClick={clearFilters}
              >
                <RotateCcw size={14} />
                Reset filters
              </button>
            </div>

            <div className="jobs-filter-grid">

              <div className="jobs-filter-group">
                <label>
                  <MapPin size={15} />
                  Location
                </label>

                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                >
                  {locations.map((item) => (
                    <option key={item} value={item}>
                      {item === "All" ? "All locations" : item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="jobs-filter-group">
                <label>
                  <Building2 size={15} />
                  Work arrangement
                </label>

                <select
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value)}
                >
                  {workModes.map((item) => (
                    <option key={item} value={item}>
                      {item === "All" ? "All work modes" : item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="jobs-filter-group">
                <label>
                  <TrendingUp size={15} />
                  Minimum match
                </label>

                <select
                  value={minMatch}
                  onChange={(e) => setMinMatch(e.target.value)}
                >
                  <option value="0">Any match score</option>
                  <option value="40">40% and above</option>
                  <option value="60">60% and above</option>
                  <option value="70">70% and above</option>
                  <option value="80">80% and above</option>
                  <option value="90">90% and above</option>
                </select>
              </div>

              <div className="jobs-filter-group">
                <label>
                  <LayoutGrid size={15} />
                  Sort results
                </label>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="match">Best match first</option>
                  <option value="title">Job title</option>
                  <option value="company">Company name</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* RESULTS */}

        <section className="jobs-results-section">

          <div className="jobs-results-heading">
            <div>
              <div className="jobs-results-title">
                <h2>Recommended opportunities</h2>
                <span>{filteredJobs.length}</span>
              </div>

              <p>
                {hasResume
                  ? "Roles ranked according to your resume and skill compatibility."
                  : "Explore available roles. Upload your resume for personalized matching."}
              </p>
            </div>

            <div className="jobs-sort-label">
              <Sparkles size={15} />
              {hasResume ? "Ranked by compatibility" : "Explore jobs"}
            </div>
          </div>

          {/* RESUME WARNING */}

          {!hasResume && (
            <div className="jobs-warning">
              <div className="jobs-warning-icon">
                <FileText size={23} />
              </div>

              <div>
                <strong>Your resume is not connected yet</strong>
                <p>
                  Upload your resume from the dashboard to unlock
                  personalized job match percentages and skill analysis.
                </p>
              </div>

              <button onClick={() => navigate("/dashboard")}>
                Upload Resume
                <ExternalLink size={14} />
              </button>
            </div>
          )}

          {account && (
            <div className="credit-bar">
              <span>{account.admin ? "Owner: unlimited applies" : `${account.remaining} applies left`}</span>
              {!account.admin && <button onClick={() => navigate("/upgrade")}>Buy more (₹1 each)</button>}
              <button onClick={() => navigate("/upgrade?plan=alerts")}>Job alerts by email (₹2)</button>
            </div>
          )}
          {applyError && <p role="alert">{applyError}</p>}

          {/* JOB LIST */}

          <div className="jobs-list">
            {filteredJobs.length > 0 ? (
              filteredJobs.slice(0, limit).map((job, index) => {
                const score = Number(job.matchScore || 0);
                const matchedSkills = job.matchedSkills || [];
                const missingSkills = job.missingSkills || [];

                return (
                  <article className="job-card" key={job.id ?? `${job.company}-${index}`}>

                    <div className="job-card-top">
                      <div className="job-company-icon">
                        <Building2 size={25} />
                      </div>

                      <div className="job-title-info">
                        <h3>{job.title}</h3>
                        <p>{job.company}</p>
                      </div>

                      <div
                        className={`job-match-badge ${
                          score >= 70
                            ? "high-match"
                            : score >= 40
                            ? "medium-match"
                            : "low-match"
                        }`}
                      >
                        <Sparkles size={14} />
                        {hasResume ? `${score}% Match` : "Not analyzed"}
                      </div>
                    </div>

                    <div className="job-details">
                      <span>
                        <MapPin size={15} />
                        {job.location || "Location not specified"}
                      </span>

                      <span>
                        <BriefcaseBusiness size={15} />
                        {job.workMode || "Not specified"}
                      </span>

                      <span>
                        <Clock3 size={15} />
                        {job.experience || "Experience not specified"}
                      </span>

                      <span>
                        <Wallet size={15} />
                        {job.salary || "Salary not disclosed"}
                      </span>
                    </div>

                    <div className="job-divider"></div>

                    <div className="job-skills-section">
                      <div className="job-skills-title">
                        <h4>Skills compatibility</h4>

                        {hasResume && (
                          <span>
                            {matchedSkills.length} of{" "}
                            {(job.skills || []).length} matched
                          </span>
                        )}
                      </div>

                      <div className="job-skills">
                        {hasResume ? (
                          <>
                            {matchedSkills.map((skill) => (
                              <span className="skill-match" key={`matched-${skill}`}>
                                <CheckCircle2 size={12} />
                                {skill}
                              </span>
                            ))}

                            {missingSkills.map((skill) => (
                              <span className="skill-missing" key={`missing-${skill}`}>
                                <XCircle size={12} />
                                {skill}
                              </span>
                            ))}

                            {matchedSkills.length === 0 &&
                              missingSkills.length === 0 && (
                                <span className="muted-skill">
                                  No skill information available
                                </span>
                              )}
                          </>
                        ) : (
                          (job.skills || []).map((skill) => (
                            <span className="muted-skill" key={skill}>
                              {skill}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    {hasResume && (
                      <div className="job-match-progress">
                        <div className="job-match-progress-label">
                          <span>Resume compatibility</span>
                          <strong>{score}%</strong>
                        </div>

                        <div className="job-match-progress-track">
                          <span style={{ width: `${Math.min(100, Math.max(0, score))}%` }} />
                        </div>
                      </div>
                    )}

                    <div className="job-card-bottom">
                      <div className="job-source">
                        <span className="source-indicator"></span>
                        Source: {job.source || "Job listing"}
                      </div>

                      <button
                        className="job-apply-button"
                        onClick={() => track(job, "Saved")}
                        disabled={isSaved(job)}
                      >
                        {isSaved(job) ? "Tracked" : "Save"}
                      </button>

                      {job.applyToken ? (
                        <button className="job-apply-button" onClick={() => apply(job)}>
                          Apply Now
                          <ExternalLink size={15} />
                        </button>
                      ) : (
                        <button className="job-apply-button" disabled>
                          Application unavailable
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="jobs-empty-state">
                <div className="empty-icon">
                  <SearchX size={30} />
                </div>

                <h3>No matching opportunities found</h3>

                <p>
                  Try changing your search keywords or adjusting
                  your filters to discover more opportunities.
                </p>

                <button onClick={clearFilters}>
                  Clear all filters
                </button>
              </div>
            )}
          </div>

          {filteredJobs.length > limit && (
            <button className="job-apply-button" onClick={() => setLimit(limit + 30)}>
              Show more
            </button>
          )}
        </section>

        {/* FOOTER */}

        <footer className="jobs-footer">
          <div className="footer-brand">
            <Zap size={16} />
            CareerMatch
          </div>

          <p>
            Find the right opportunity. Build the career you deserve.
          </p>

          <span>© 2026 CareerMatch. All rights reserved.</span>
        </footer>
      </main>
    </div>
  );
}
