import React from "react";
import { useNavigate } from "react-router-dom";

/*
  Reusable Header component.
  Place this once at the top-level (App.jsx or Layout.jsx).
  It shows: brand, nav links, Continue mini card, and user avatar.
  It does NOT duplicate any other header content.
*/

export default function Header({ user, progress = null }) {
  const nav = useNavigate();

  function initials(name = "") {
    try {
      const parts = name.trim().split(/\s+/);
      return (parts[0]?.[0] || "U").toUpperCase();
    } catch {
      return "U";
    }
  }

  return (
    <header
      style={{
        background: "white",
        padding: "12px 28px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid #e6e9ef",
        position: "sticky",
        top: 0,
        zIndex: 40,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div
          style={{
            fontWeight: 800,
            color: "#2d3f8c",
            fontSize: 22,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span style={{ fontSize: 28 }}>QuizGenie</span>
        </div>

        {/* Primary nav */}
        <nav aria-label="Main navigation" style={{ display: "flex", gap: 8 }}>
          <NavLink label="Home" to="/" />
          <NavLink label="Profile" to="/profile" />
          <NavLink label="Login" to="/login" />
          <NavLink label="Register" to="/register" />
        </nav>
      </div>

      {/* Right side: continue card + user */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "8px 12px",
            borderRadius: 12,
            background: "#f7fbff",
            border: "1px solid #eef4ff",
          }}
        >
          <div style={{ fontSize: 13, color: "#0f172a", fontWeight: 700 }}>Continue</div>

          {/* Small horizontal progress bar */}
          <div style={{ width: 200, minWidth: 140 }}>
            <div style={{ height: 8, background: "#edf2ff", borderRadius: 8, overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: `${(progress?.percent ?? 0).toFixed(0)}%`,
                  background: "linear-gradient(90deg,#2563eb,#60a5fa)",
                  transition: "width .45s ease",
                }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: "#6b7280" }}>
              <div>{progress?.quizName ?? "No saved quiz"}</div>
              <div style={{ fontWeight: 700 }}>{(progress?.percent ?? 0).toFixed(0)}%</div>
            </div>
          </div>

          <button
            onClick={() => {
              if (!progress) {
                alert("No saved quiz found. Please go to Take Quiz.");
                nav("/take-quiz");
                return;
              }
              if (progress.lastRoute) nav(progress.lastRoute);
              else if (progress.quizId) nav(`/quiz/${progress.quizId}`);
              else nav("/profile");
            }}
            style={{
              padding: "8px 14px",
              background: "#2563eb",
              color: "#fff",
              border: "none",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 700,
            }}
          >
            Continue
          </button>
        </div>

        {/* user avatar */}
        {user ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: "linear-gradient(135deg,#60a5fa,#7c3aed)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                cursor: "default",
              }}
              title={user.username}
            >
              {initials(user.username)}
            </div>
            <div style={{ fontWeight: 600, color: "#0f172a" }}>{user.username}</div>
          </div>
        ) : (
          <button
            onClick={() => nav("/login")}
            style={{
              padding: "8px 14px",
              background: "#2d3f8c",
              color: "white",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontWeight: 700,
            }}
          >
            Login
          </button>
        )}
      </div>
    </header>
  );
}

function NavLink({ label, to }) {
  const nav = useNavigate();
  return (
    <button
      onClick={() => nav(to)}
      style={{
        background: "transparent",
        border: "none",
        padding: "6px 10px",
        cursor: "pointer",
        color: "#2d3f8c",
        fontWeight: 600,
        fontSize: 15,
      }}
    >
      {label}
    </button>
  );
}
