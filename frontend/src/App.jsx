// src/App.jsx
import React, { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Header from "./components/Header";
import api from "./api/axios";

export default function App() {
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadProfileAndProgress() {
      setLoadingProfile(true);

      // 1) load profile (returns 401 / error if not logged in)
      try {
        const res = await api.get("users/profile/");
        if (mounted) setUser(res.data || null);
      } catch (err) {
        if (mounted) setUser(null);
      }

      // 2) load progress (adjust endpoint name if your backend uses something else)
      const progressEndpoint = "users/progress/"; // change if needed
      try {
        const r = await api.get(progressEndpoint);
        if (!mounted) return;
        const data = r.data;
        if (!data) {
          setProgress(null);
        } else if (Array.isArray(data)) {
          // pick most recent or last item
          const chosen = data.length ? data[data.length - 1] : null;
          setProgress(normalizeProgress(chosen));
        } else {
          setProgress(normalizeProgress(data));
        }
      } catch (err) {
        if (mounted) setProgress(null);
      } finally {
        if (mounted) setLoadingProfile(false);
      }
    }

    loadProfileAndProgress();

    return () => {
      mounted = false;
    };
  }, []);

  // helper to map different server shapes into the header-friendly shape
  function normalizeProgress(raw = null) {
    if (!raw) return null;
    const percent = raw.percent ?? raw.progress ?? raw.percentage ?? 0;
    const quizName =
      raw.quizName ??
      raw.title ??
      raw.name ??
      raw.quiz_title ??
      (raw.quiz && raw.quiz.name) ??
      "Saved quiz";
    const quizId = raw.quizId ?? raw.quiz_id ?? raw.id ?? (raw.quiz && raw.quiz.id) ?? null;
    const lastRoute = raw.lastRoute ?? raw.last_route ?? null;

    return {
      percent: Number(percent),
      quizName,
      quizId,
      lastRoute,
      raw,
    };
  }

  return (
    <div style={{ fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, Arial" }}>
      {/* Single reusable header mounted once */}
      <Header user={user} progress={progress} />

      {/* Page content */}
      <main style={{ padding: 24, maxWidth: 1240, margin: "0 auto" }}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
    </div>
  );
}
