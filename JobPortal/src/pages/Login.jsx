
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Mail,
  Lock,
  Eye,
  EyeOff,
  FileCheck,
  Search,
  TrendingUp
} from "lucide-react";
import "./Auth.css";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    let account;

    try {
      account = JSON.parse(
        localStorage.getItem("jobportal_account") || "null"
      );
    } catch {
      setError("Account data is invalid. Please sign up again.");
      return;
    }

    if (!account) {
      setError("No account found. Please create an account first.");
      return;
    }

    if (
      email.trim().toLowerCase() !==
        String(account.email || "").trim().toLowerCase() ||
      password !== account.password
    ) {
      setError("Incorrect email or password. Please try again.");
      return;
    }

    localStorage.setItem("jobportal_user", account.email);
    navigate("/dashboard", { replace: true });
  };

  return (
    <div className="auth-page">
      <section className="auth-brand">
        <div className="brand-logo">
          <BriefcaseBusiness size={30} />
          <span>CareerPilot</span>
        </div>

        <div className="brand-content">
          <h1>Your next career move starts here.</h1>
          <p>
            Find the right opportunities, improve your resume
            and take control of your professional journey.
          </p>

          <div className="brand-features">
            <div className="brand-feature">
              <div className="feature-icon">
                <FileCheck size={20} />
              </div>
              <span>Analyze your resume with ATS scoring</span>
            </div>

            <div className="brand-feature">
              <div className="feature-icon">
                <Search size={20} />
              </div>
              <span>Discover jobs matching your skills</span>
            </div>

            <div className="brand-feature">
              <div className="feature-icon">
                <TrendingUp size={20} />
              </div>
              <span>Track your career opportunities</span>
            </div>
          </div>
        </div>

        <div className="brand-footer">
          Your career. Your opportunities. Your future.
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-container">
          <div className="auth-mobile-logo">
            <BriefcaseBusiness size={28} />
            CareerPilot
          </div>

          <h2 className="auth-heading">Welcome back!</h2>

          <p className="auth-subtitle">
            Enter your details to access your personal job dashboard.
          </p>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <label className="auth-label">Email Address</label>

            <div className="auth-input-wrap">
              <Mail size={19} />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <label className="auth-label">Password</label>

            <div className="auth-input-wrap">
              <Lock size={19} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="auth-eye"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <button
              type="submit"
              className="auth-primary-btn"
            >
              Sign In to Your Account
            </button>
          </form>

          <p className="auth-switch">
            New to CareerPilot?{" "}
            <Link to="/signup">Create an account</Link>
          </p>

          <p className="auth-mobile-note">
            Find opportunities. Build your future.
          </p>
        </div>
      </section>
    </div>
  );
}
