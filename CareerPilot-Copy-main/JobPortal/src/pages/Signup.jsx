
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  FileCheck,
  Search,
  TrendingUp
} from "lucide-react";
import "./Auth.css";

export default function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = (e) => {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (!normalizedEmail) {
      setError("Please enter a valid email address.");
      return;
    }

    let existingAccount;

    try {
      existingAccount = JSON.parse(
        localStorage.getItem("jobportal_account") || "null"
      );
    } catch {
      setError("Unable to read account data. Please try again.");
      return;
    }

    if (
      existingAccount &&
      existingAccount.email?.toLowerCase() === normalizedEmail
    ) {
      setError("This email is already registered. Please login.");
      return;
    }

    setLoading(true);

    const user = {
      name: name.trim(),
      email: normalizedEmail,
      password: password
    };

    try {
      localStorage.setItem(
        "jobportal_account",
        JSON.stringify(user)
      );

      navigate("/", { replace: true });
    } catch {
      setError("Unable to create account. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <section className="auth-brand">

        <div className="brand-logo">
          <BriefcaseBusiness size={30} />
          <span>CareerPilot</span>
        </div>

        <div className="brand-content">

          <h1>Build your future with the right opportunities.</h1>

          <p>
            Create your personal career space and make
            your next job search smarter and easier.
          </p>

          <div className="brand-features">

            <div className="brand-feature">
              <div className="feature-icon">
                <FileCheck size={20} />
              </div>
              <span>Get insights into your resume</span>
            </div>

            <div className="brand-feature">
              <div className="feature-icon">
                <Search size={20} />
              </div>
              <span>Find opportunities suited to you</span>
            </div>

            <div className="brand-feature">
              <div className="feature-icon">
                <TrendingUp size={20} />
              </div>
              <span>Move closer to your career goals</span>
            </div>

          </div>
        </div>

        <div className="brand-footer">
          One platform. Better career opportunities.
        </div>

      </section>

      <section className="auth-form-side">

        <div className="auth-form-container">

          <div className="auth-mobile-logo">
            <BriefcaseBusiness size={28} />
            CareerPilot
          </div>

          <h2 className="auth-heading">Create your account</h2>

          <p className="auth-subtitle">
            Join CareerPilot and make your job search easier.
          </p>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup}>

            <label className="auth-label">Full Name</label>

            <div className="auth-input-wrap">
              <User size={19} />

              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                minLength={2}
                required
              />
            </div>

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

            <label className="auth-label">Create Password</label>

            <div className="auth-input-wrap">
              <Lock size={19} />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={6}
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
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create My Account"}
            </button>

          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <Link to="/">Sign In</Link>
          </p>

          <p className="auth-mobile-note">
            Your journey to a better career starts here.
          </p>

        </div>

      </section>

    </div>
  );
}
