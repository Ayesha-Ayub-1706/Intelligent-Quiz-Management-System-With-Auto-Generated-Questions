import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../api/auth"; // keep your existing API helper
import "./Register.css";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  function validate() {
    const e = {};
    if (!username.trim()) e.username = "Please enter a username.";
    if (!email.trim()) e.email = "Please enter an email.";
    else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Enter a valid email address.";
    if (!password) e.password = "Please enter a password.";
    else if (password.length < 6) e.password = "Password must be at least 6 characters.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(evt) {
    evt.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    try {
      await register({ username, email, password });
      setSuccess("Account created successfully! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      const serverMsg = err?.response?.data?.message || err?.response?.data || err?.message;
      setErrors({ submit: serverMsg || "Registration failed. Try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="reg-page">
      <div className="reg-card" role="region" aria-labelledby="reg-heading">
        <h1 id="reg-heading" className="reg-title">Create account</h1>
        <p className="reg-sub">Join us — use your email to create a new account.</p>

        {success && <div className="notice success">{success}</div>}
        {errors.submit && <div className="notice error">{errors.submit}</div>}

        <form onSubmit={handleSubmit} className="reg-form" noValidate>
          <div className="field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Your username"
              aria-invalid={!!errors.username}
            />
            {errors.username && <div className="field-error">{errors.username}</div>}
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              aria-invalid={!!errors.email}
            />
            {errors.email && <div className="field-error">{errors.email}</div>}
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="password-row">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                aria-invalid={!!errors.password}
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
            {errors.password && <div className="field-error">{errors.password}</div>}
          </div>

          <button className="submit-btn" type="submit" disabled={loading || !!success}>
            {loading ? <span className="spinner" aria-hidden="true"></span> : null}
            {loading ? "Creating..." : success ? "Done" : "Create account"}
          </button>
        </form>

        <div className="foot">
          Already have an account?{" "}
          <button className="link-btn" onClick={() => navigate("/login")}>Sign in</button>
        </div>
      </div>
    </div>
  );
}
