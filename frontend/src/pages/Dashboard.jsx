import React, { useContext, useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DashboardNavbar from "../components/DashboardNavbar";
import { AuthContext } from "../context/AuthContext";
import API from "../utils/api";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import {
  BookOpen,
  Clock,
  Trophy,
  BarChart3,
  Play,
  Search,
  Sparkles,
  FileQuestion,
  Lock,
  RotateCcw,
} from "lucide-react";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  const loadDashboard = useCallback(async () => {
    try {
      const [quizRes, attemptRes] = await Promise.allSettled([
        API.get("quizzes/"),
        API.get("attempts/"),
      ]);

      if (quizRes.status === "fulfilled") {
        const qData = quizRes.value.data;
        setQuizzes(Array.isArray(qData) ? qData : qData.results || []);
      }
      if (attemptRes.status === "fulfilled") {
        const aData = attemptRes.value.data;
        setAttempts(Array.isArray(aData) ? aData : []);
      }
    } catch (err) {
      console.error("Dashboard load error:", err);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    const onFocus = () => loadDashboard();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadDashboard]);

  if (!user) return null;

  const avgScore =
    attempts.length > 0
      ? (
          attempts.reduce((acc, a) => acc + Number(a.score || 0), 0) /
          attempts.length
        ).toFixed(1)
      : "—";

  const bestScore =
    attempts.length > 0
      ? Math.max(...attempts.map((a) => Number(a.score || 0))).toFixed(1)
      : "—";

  const filteredQuizzes = quizzes.filter(
    (q) =>
      q.title.toLowerCase().includes(search.toLowerCase()) ||
      (q.description || "").toLowerCase().includes(search.toLowerCase())
  );

  const stats = [
    {
      label: "Available Quizzes",
      value: quizzes.length,
      icon: BookOpen,
      color: "#4f46e5",
      bg: "rgba(79, 70, 229, 0.1)",
    },
    {
      label: "Completed Attempts",
      value: attempts.length,
      icon: Trophy,
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.1)",
    },
    {
      label: "Average Score",
      value: avgScore === "—" ? "—" : `${avgScore}%`,
      icon: BarChart3,
      color: "#0ea5e9",
      bg: "rgba(14, 165, 233, 0.1)",
    },
    {
      label: "Best Score",
      value: bestScore === "—" ? "—" : `${bestScore}%`,
      icon: Sparkles,
      color: "#f59e0b",
      bg: "rgba(245, 158, 11, 0.1)",
    },
  ];

  return (
    <>
      <DashboardNavbar />

      <div className="container py-5">
        {/* Header */}
        <motion.div
          className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <span className="qh-badge qh-badge-primary mb-2">Student Portal</span>
            <h2 className="fw-bold qh-heading mb-1">
              Welcome back, {user?.username || "Student"}
            </h2>
            <p className="text-muted mb-0">
              Choose an assessment below or review your recent performance.
            </p>
          </div>
        </motion.div>

        {/* KPI Cards */}
        <div className="row g-3 mb-5">
          {stats.map((s, idx) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={idx}
                className="col-6 col-lg-3"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className="qh-card p-3 p-md-4 h-100 d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                      width: 48,
                      height: 48,
                      backgroundColor: s.bg,
                      color: s.color,
                    }}
                  >
                    <Icon size={22} />
                  </div>
                  <div>
                    <div className="text-muted small">{s.label}</div>
                    <div className="fs-4 fw-bold qh-heading">{s.value}</div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Available Quizzes */}
        <section className="mb-5">
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-3">
            <h4 className="fw-bold qh-heading mb-0 d-flex align-items-center gap-2">
              <BookOpen size={20} className="text-primary" />
              Available Quizzes
            </h4>

            <div className="input-group" style={{ maxWidth: 280 }}>
              <span className="input-group-text bg-white border-end-0">
                <Search size={16} className="text-muted" />
              </span>
              <input
                type="text"
                className="form-control qh-input border-start-0"
                placeholder="Search quizzes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="qh-card p-5 text-center text-muted">
              Loading available quizzes...
            </div>
          ) : filteredQuizzes.length === 0 ? (
            <div className="qh-card p-5 text-center text-muted">
              No quizzes match your search right now.
            </div>
          ) : (
            <div className="row g-4">
              {filteredQuizzes.map((quiz, idx) => {
                const isLocked = quiz.has_attempted && !quiz.can_attempt;
                const isRetake = quiz.has_attempted && quiz.can_attempt;

                return (
                  <motion.div
                    key={quiz.id}
                    className="col-md-6 col-lg-4"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                  >
                    <div
                      className={`qh-card qh-card-hover p-4 h-100 d-flex flex-column ${
                        isLocked ? "opacity-75" : ""
                      }`}
                    >
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <h5 className="fw-bold mb-0">{quiz.title}</h5>
                        <span className="qh-badge qh-badge-primary flex-shrink-0">
                          <Clock size={12} /> {quiz.duration}m
                        </span>
                      </div>

                      {isLocked && (
                        <div className="mb-2">
                          <span className="qh-badge qh-badge-success">
                            <Lock size={12} /> Completed (
                            {Number(quiz.last_score ?? 0).toFixed(1)}%)
                          </span>
                        </div>
                      )}

                      {isRetake && (
                        <div className="mb-2">
                          <span className="qh-badge qh-badge-warning">
                            <RotateCcw size={12} /> Retake Enabled by Admin
                          </span>
                        </div>
                      )}

                      <p className="text-muted small flex-grow-1 mb-3">
                        {quiz.description ||
                          "Test your knowledge with this timed assessment."}
                      </p>

                      <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                        <span className="small text-muted d-flex align-items-center gap-1">
                          <FileQuestion size={15} />
                          {quiz.questions?.length ?? 0} Questions
                        </span>

                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-light btn-sm rounded-pill px-3 border"
                            onClick={() => navigate(`/quiz/${quiz.id}`)}
                          >
                            Details
                          </button>

                          {isLocked ? (
                            <button
                              className="btn btn-secondary btn-sm rounded-pill px-3 d-flex align-items-center gap-1"
                              disabled
                              title="Already attempted. Ask an admin to allow a retake."
                            >
                              <Lock size={13} /> Attempted
                            </button>
                          ) : (
                            <button
                              className="btn btn-primary btn-sm rounded-pill px-3 d-flex align-items-center gap-1"
                              onClick={() => navigate(`/quiz/${quiz.id}/take`)}
                            >
                              <Play size={13} /> {isRetake ? "Retake" : "Start"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        {/* Past Attempts */}
        <section>
          <h4 className="fw-bold qh-heading mb-3 d-flex align-items-center gap-2">
            <Trophy size={20} className="text-success" />
            Recent Attempts
          </h4>

          {attempts.length === 0 ? (
            <div className="qh-card p-5 text-center text-muted">
              You haven&apos;t attempted any quizzes yet. Pick one above to get started!
            </div>
          ) : (
            <div className="qh-table-wrapper shadow-sm">
              <div className="table-responsive">
                <table className="table qh-table">
                  <thead>
                    <tr>
                      <th>Quiz</th>
                      <th>Score</th>
                      <th>Correct / Total</th>
                      <th>Submitted On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map((attempt) => {
                      const scoreVal = Number(attempt.score || 0);
                      const badgeClass =
                        scoreVal >= 75
                          ? "qh-badge-success"
                          : scoreVal >= 50
                          ? "qh-badge-warning"
                          : "qh-badge-danger";
                      return (
                        <tr key={attempt.id}>
                          <td className="fw-semibold">{attempt.quiz_title}</td>
                          <td>
                            <span className={`qh-badge ${badgeClass} qh-mono`}>
                              {scoreVal.toFixed(1)}%
                            </span>
                          </td>
                          <td className="qh-mono">
                            {attempt.correct_answers} / {attempt.total_questions}
                          </td>
                          <td className="text-muted small">
                            {new Date(attempt.created_at).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
