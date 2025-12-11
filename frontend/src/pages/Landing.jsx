import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Landing() {
  const nav = useNavigate();

  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState(null);

  // load server-backed profile & progress (simplified)
  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const prof = await api.get("users/profile/").then(r => r.data).catch(() => null);
        if (!mounted) return;
        setUser(prof);
      } catch {}
      try {
        // try a single progress endpoint your server actually returns
        const p = await api.get("users/progress/").then(r => r.data).catch(() => null);
        if (!mounted) return;
        // normalize
        if (Array.isArray(p)) {
          setProgress(p[p.length - 1] || null);
        } else {
          setProgress(p);
        }
      } catch {}
    }
    load();
    return () => (mounted = false);
  }, []);

  function handleStart() {
    if (!user) {
      alert("Please login to continue");
      nav("/login");
      return;
    }
    nav("/profile");
  }

  function handleTakeQuiz() {
    if (!user) {
      alert("Please login to continue");
      nav("/login");
      return;
    }
    nav("/take-quiz");
  }

  return (
    <div style={{ fontFamily: "Inter, sans-serif", background: "#f3f7ff", minHeight: "100vh", paddingBottom: 40 }}>
      {/* NOTE: Header removed from here. Use Header.jsx at top-level instead */}

      {/* HERO / ACTIONS */}
      <div style={{ maxWidth: 1200, margin: "36px auto", padding: "0 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div style={{ background: "white", padding: 24, borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}>
            <h3 style={{ marginTop: 0 }}>Create a Quiz</h3>
            <p style={{ fontSize: 14, color: "#555" }}>Design custom quizzes powered by AI. Choose your topics and difficulty.</p>
            <div style={{ marginTop: 16 }}>
              <span style={{ fontSize: 12, padding: "4px 10px", marginRight: 6, background: "#e8f1ff", color: "#275dc4", borderRadius: 6 }}>AI-Powered</span>
              <span style={{ fontSize: 12, padding: "4px 10px", background: "#e8ffe9", color: "#1d8c4a", borderRadius: 6 }}>Instant Generation</span>
            </div>
            <button style={{ marginTop: 20, background: "#275dc4", color: "white", padding: "10px 20px", borderRadius: 8, border: "none", cursor: "pointer" }}>Create Quiz</button>
          </div>

          <div style={{ background: "white", padding: 24, borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}>
            <h3 style={{ marginTop: 0 }}>Take a Quiz</h3>
            <p style={{ fontSize: 14, color: "#555" }}>Challenge yourself with quizzes across topics. Track progress and earn XP.</p>
            <div style={{ marginTop: 16 }}>
              <span style={{ fontSize: 12, padding: "4px 10px", marginRight: 6, background: "#fff7e6", color: "#dd6b20", borderRadius: 6 }}>Track Progress</span>
              <span style={{ fontSize: 12, padding: "4px 10px", background: "#e6faff", color: "#17889f", borderRadius: 6 }}>Leaderboard</span>
            </div>
            <button onClick={handleTakeQuiz} style={{ marginTop: 20, background: "#dd6b20", color: "white", padding: "10px 20px", borderRadius: 8, border: "none", cursor: "pointer" }}>Take Quiz</button>
          </div>
        </div>

        {/* Progress Section */}
        <div style={{ marginTop: 40, background: "white", padding: 24, borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}>
          <h3>Your Progress</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20, marginTop: 20 }}>
            <div style={{ background: "#f0f4ff", padding: 20, borderRadius: 12 }}>
              <h4>Experience Points</h4>
              <p style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>2450 XP</p>
              <p style={{ fontSize: 12, marginTop: 4 }}>Level 8 · 550 XP to next</p>
            </div>
            <div style={{ background: "#fff4e8", padding: 20, borderRadius: 12 }}>
              <h4>Current Streak</h4>
              <p style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>7 Days</p>
              <p style={{ fontSize: 12, marginTop: 4 }}>Keep going! You're on fire 🔥</p>
            </div>
            <div style={{ background: "#fff7d9", padding: 20, borderRadius: 12 }}>
              <h4>Achievements</h4>
              <p style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>12 Badges</p>
              <p style={{ fontSize: 12, marginTop: 4 }}>New badge unlocked!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
