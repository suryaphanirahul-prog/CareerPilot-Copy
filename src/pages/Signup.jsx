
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

const API_URL = `${import.meta.env.VITE_API_URL || ""}/api/auth`;

export default function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      navigate("/", {
        replace: true,
        state: {
          signupMessage: "Account created successfully! Please sign in."
        }
      });

    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to server. Please check your backend."
          : err.message
      );
    } finally {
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
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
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
