import React, { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import "./Profile.css";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const nav = useNavigate();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.get("users/profile/");
        if (!mounted) return;
        setProfile(res.data);
      } catch (err) {
        console.error("Profile load failed", err);
        setErr("Failed to load profile. Redirecting to login...");
        // small delay so user sees message then redirect
        setTimeout(() => nav("/login"), 900);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => (mounted = false);
  }, [nav]);

  function initials(name = "") {
    const parts = name.trim().split(/\s+/);
    if (!parts.length) return "U";
    return (parts[0][0] || "U") + (parts[1]?.[0] || "");
  }

  function handleLogout() {
    // clear tokens — adapt if you store differently
    try {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
    } catch (e) {}
    nav("/login");
  }

  async function handleCopyEmail() {
    if (!profile?.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      alert("Email copied to clipboard");
    } catch {
      alert("Could not copy email");
    }
  }

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-card">
          <div className="skeleton-avatar" />
          <div className="skeleton-line short" />
          <div className="skeleton-line" />
          <div className="skeleton-line" />
        </div>
      </div>
    );
  }

  if (err) {
    return (
      <div className="profile-page">
        <div className="profile-card">
          <div className="notice error">{err}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-head">
          <div className="avatar" aria-hidden>
            {initials(profile?.username || "")}
          </div>
          <div className="head-right">
            <h1 className="profile-title">My Profile</h1>
            <div className="small-muted">Welcome back{profile?.username ? `, ${profile.username}` : ""}.</div>
          </div>
        </div>

        <div className="profile-grid">
          <div className="kv">
            <div className="k">Username</div>
            <div className="v">{profile.username}</div>
          </div>

          <div className="kv">
            <div className="k">Email</div>
            <div className="v">
              {profile.email}
              <button className="tiny-btn" onClick={handleCopyEmail} title="Copy email">Copy</button>
            </div>
          </div>

          <div className="kv">
            <div className="k">Domain</div>
            <div className="v">{profile.domain || "—"}</div>
          </div>

          <div className="kv">
            <div className="k">Id</div>
            <div className="v">{profile.id}</div>
          </div>
        </div>

        <div className="profile-actions">
          <button className="btn outline" onClick={() => nav("/profile/edit")}>Edit profile</button>
          <button
            className="btn"
            onClick={() => {
              // confirm then logout
              if (window.confirm("Sign out now?")) handleLogout();
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
