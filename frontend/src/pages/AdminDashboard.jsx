import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Users,
  BarChart3,
  Eye,
  ArrowRight,
  BookOpen,
  Trophy,
} from "lucide-react";
import { motion } from "framer-motion";
import DashboardNavbar from "../components/DashboardNavbar";
import API from "../utils/api";

export default function AdminDashboard() {
  const [counts, setCounts] = useState({
    quizzes: "—",
    users: "—",
    attempts: "—",
  });

  const loadStats = async () => {
    const [qRes, uRes, rRes] = await Promise.allSettled([
      API.get("quizzes/"),
      API.get("admin/users/"),
      API.get("quizzes/reports/"),
    ]);

    setCounts({
      quizzes:
        qRes.status === "fulfilled" && Array.isArray(qRes.value.data)
          ? qRes.value.data.length
          : 0,
      users:
        uRes.status === "fulfilled" && Array.isArray(uRes.value.data)
          ? uRes.value.data.length
          : 0,
      attempts:
        rRes.status === "fulfilled" && Array.isArray(rRes.value.data)
          ? rRes.value.data.length
          : 0,
    });
  };

  useEffect(() => {
    loadStats();
    const onFocus = () => loadStats();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const kpis = [
    {
      label: "Total Quizzes",
      value: counts.quizzes,
      icon: BookOpen,
      color: "#4f46e5",
      bg: "rgba(79, 70, 229, 0.1)",
    },
    {
      label: "Registered Users",
      value: counts.users,
      icon: Users,
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.1)",
    },
    {
      label: "Total Attempts",
      value: counts.attempts,
      icon: Trophy,
      color: "#f59e0b",
      bg: "rgba(245, 158, 11, 0.1)",
    },
  ];

  const cards = [
    {
      title: "Manage Quizzes",
      desc: "Create quizzes, configure durations, and build question banks.",
      icon: ClipboardList,
      color: "#4f46e5",
      bg: "rgba(79, 70, 229, 0.1)",
      link: "/admin/quizzes",
    },
    {
      title: "Manage Users",
      desc: "Inspect registered student accounts and their attempt counts.",
      icon: Users,
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.1)",
      link: "/admin/users",
    },
    {
      title: "Analytics & Reports",
      desc: "Filter attempt history by user, quiz, or date and export PDFs.",
      icon: BarChart3,
      color: "#f59e0b",
      bg: "rgba(245, 158, 11, 0.1)",
      link: "/admin/reports",
    },
    {
      title: "Student Portal Preview",
      desc: "View the live quiz catalog and attempt quizzes as a learner.",
      icon: Eye,
      color: "#0ea5e9",
      bg: "rgba(14, 165, 233, 0.1)",
      link: "/dashboard",
    },
  ];

  return (
    <>
      <DashboardNavbar />
      <div className="container py-5">
        <motion.div
          className="mb-4"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="qh-badge qh-badge-primary mb-2">Admin Console</span>
          <h2 className="fw-bold qh-heading mb-1">Platform Overview</h2>
          <p className="text-muted mb-0">
            Manage assessments, monitor learners, and export performance reports.
          </p>
        </motion.div>

        {/* Live KPIs */}
        <div className="row g-3 mb-5">
          {kpis.map((k, idx) => {
            const Icon = k.icon;
            return (
              <motion.div
                key={idx}
                className="col-md-4"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className="qh-card p-4 d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: 50,
                      height: 50,
                      backgroundColor: k.bg,
                      color: k.color,
                    }}
                  >
                    <Icon size={24} />
                  </div>
                  <div>
                    <div className="text-muted small">{k.label}</div>
                    <div className="fs-3 fw-bold qh-heading qh-mono">
                      {k.value}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Navigation Modules */}
        <h5 className="fw-bold qh-heading mb-3">Management Modules</h5>
        <div className="row g-4">
          {cards.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={i}
                className="col-md-6 col-lg-3"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
              >
                <Link to={card.link} className="text-decoration-none">
                  <div className="qh-card qh-card-hover p-4 h-100 d-flex flex-column">
                    <div
                      className="rounded-3 d-inline-flex align-items-center justify-content-center mb-3"
                      style={{
                        width: 48,
                        height: 48,
                        backgroundColor: card.bg,
                        color: card.color,
                      }}
                    >
                      <Icon size={24} />
                    </div>
                    <h5 className="fw-bold text-dark mb-2">{card.title}</h5>
                    <p className="text-muted small flex-grow-1 mb-3">
                      {card.desc}
                    </p>
                    <span className="text-primary fw-semibold small d-inline-flex align-items-center gap-1">
                      Open <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </>
  );
}
