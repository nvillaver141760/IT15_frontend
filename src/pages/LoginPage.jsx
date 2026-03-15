import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../services/api";
import "./LoginPage.css";

export default function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [view, setView] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please enter both email and password"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("Please enter a valid email address"); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }

    setLoading(true);
  try {
    const data = await authApi.login({ email, password });

    localStorage.setItem("authToken", data.access_token);
    localStorage.setItem("user", JSON.stringify(data.user));

    onLogin(data.user, data.access_token);
    navigate("/dashboard");
  } catch (err) {
    setError(err.message || "Invalid email or password");
  } finally {
    setLoading(false);
  }
};

  const handleForgotPassword = (e) => {
    e.preventDefault();
    setForgotError("");
    if (!forgotEmail) { setForgotError("Please enter your email address"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail)) { setForgotError("Please enter a valid email address"); return; }
    setForgotLoading(true);
    setTimeout(() => {
      setForgotLoading(false);
      setResetSuccess(true);
      setTimeout(() => handleBackToLogin(), 3000);
    }, 1500);
  };

  const handleBackToLogin = () => {
    setView("login");
    setForgotEmail("");
    setForgotError("");
    setResetSuccess(false);
  };

  return (
    <div className="login-container">
      <div className="grid-pattern" />
      <div className="gradient-blob blob-1" />
      <div className="gradient-blob blob-2" />
      <div className="login-content">
        <div className="login-header">
          <div className="logo">🏫</div>
          <h1 className="app-title">AcadPortal</h1>
          <p className="welcome-text">Academic Program & Subject Offering System</p>
        </div>
        <div className="login-card">
          {view === "login" ? (
            <>
              {error && <div className="error-message">{error}</div>}
              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label htmlFor="email" className="form-label">Email Address</label>
                  <input id="email" type="email" className="form-input"
                    placeholder="admin@acadportal.edu" value={email}
                    onChange={(e) => setEmail(e.target.value)} disabled={loading} />
                </div>
                <div className="form-group">
                  <label htmlFor="password" className="form-label">Password</label>
                  <input id="password" type="password" className="form-input"
                    placeholder="Enter your password" value={password}
                    onChange={(e) => setPassword(e.target.value)} disabled={loading} />
                </div>
                <div className="form-footer">
                  <label className="checkbox-wrapper">
                    <input type="checkbox" className="form-checkbox" checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)} disabled={loading} />
                    <span className="checkbox-label">Remember me</span>
                  </label>
                  <a href="#" className="forgot-link"
                    onClick={(e) => { e.preventDefault(); setView("forgotPassword"); }}>
                    Forgot password?
                  </a>
                </div>
                <button type="submit" className="signin-button" disabled={loading}
                  style={{ opacity: loading ? 0.7 : 1, cursor: loading ? "not-allowed" : "pointer" }}>
                  {loading && <span className="loading-spinner" />}
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </form>
              <div className="signup-section">
                Don't have an account?{" "}
                <Link to="/signup" className="signup-link">Sign up here</Link>
              </div>
            </>
          ) : (
            <>
              <div style={{ marginBottom: 20 }}>
                <button onClick={handleBackToLogin}
                  style={{ background: "none", border: "none", color: "rgba(59,130,246,0.9)",
                    cursor: "pointer", fontSize: 14, fontWeight: 500, padding: 0 }}>
                  ← Back to Login
                </button>
              </div>
              {resetSuccess ? (
                <div style={{ textAlign: "center", padding: "20px 0" }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
                  <h3 style={{ color: "#10b981", fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
                    Password Reset Link Sent!
                  </h3>
                  <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 13 }}>
                    We've sent a reset link to: <span style={{ fontWeight: 600 }}>{forgotEmail}</span>
                  </p>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword}>
                  <h2 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 700, color: "#fff", textAlign: "center" }}>
                    Reset Your Password
                  </h2>
                  <p style={{ textAlign: "center", color: "rgba(255,255,255,0.6)", fontSize: 13, marginBottom: 24 }}>
                    Enter your email and we'll send you a reset link.
                  </p>
                  {forgotError && <div className="error-message">{forgotError}</div>}
                  <div className="form-group">
                    <label htmlFor="forgot-email" className="form-label">Email Address</label>
                    <input id="forgot-email" type="email" className="form-input"
                      placeholder="admin@acadportal.edu" value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)} disabled={forgotLoading} />
                  </div>
                  <button type="submit" className="signin-button" disabled={forgotLoading}
                    style={{ opacity: forgotLoading ? 0.7 : 1, cursor: forgotLoading ? "not-allowed" : "pointer", marginTop: 8 }}>
                    {forgotLoading && <span className="loading-spinner" />}
                    {forgotLoading ? "Sending..." : "Send Reset Link"}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
      <div className="login-footer">© 2024 AcadPortal. All rights reserved.</div>
    </div>
  );
}
