import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api/auth"; // keep your existing API helper
import "./Login.css";

export default function Login() {
  const [identifier, setIdentifier] = useState(""); // email or username
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    if (!identifier.trim() || !password) {
      setErr("Please provide both email/username and password.");
      return;
    }

    setLoading(true);
    try {
      // adapt to your auth.login signature: here it's (identifier, password)
      const profile = await login(identifier, password);
      // assume login stores tokens; navigate to profile
      navigate("/profile");
    } catch (error) {
      // Friendly server message parsing (axios/fetch safe)
      const message =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        error?.detail ||
        error?.message ||
        JSON.stringify(error) ||
        "Login failed";
      setErr(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card" role="region" aria-labelledby="login-heading">
        <h1 id="login-heading" className="login-title">Login</h1>

        {err && <div className="notice error">{err}</div>}

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          <div className="field">
            <label htmlFor="identifier" className="visually-hidden">Email or Username</label>
            <input
              id="identifier"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="email or username"
              autoComplete="username"
            />
          </div>

          <div className="field">
            <label htmlFor="password" className="visually-hidden">Password</label>
            <div className="password-row">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="password"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="show-toggle"
                onClick={() => setShowPassword(s => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button className="submit-btn" type="submit" disabled={loading}>
            {loading ? <span className="spinner" aria-hidden="true"></span> : null}
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="login-foot">
          Don't have an account?{" "}
          <button className="link-btn" onClick={() => navigate("/register")}>Create account</button>
        </div>
      </div>
    </div>
  );
}
