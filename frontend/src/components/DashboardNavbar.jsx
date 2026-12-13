import React, { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  User,
  LogOut,
  GraduationCap,
  LayoutDashboard,
  ClipboardList,
  Users,
  BarChart3,
  Shield,
  Mail,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AuthContext } from "../context/AuthContext";

export default function DashboardNavbar() {
  const { user, setUser } = useContext(AuthContext);
  const [showProfile, setShowProfile] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = Boolean(user?.is_superuser || user?.is_staff);
  const homeRoute = isAdmin ? "/admin/dashboard" : "/dashboard";

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  const navItems = isAdmin
    ? [
        { label: "Overview", path: "/admin/dashboard", icon: LayoutDashboard },
        { label: "Quizzes", path: "/admin/quizzes", icon: ClipboardList },
        { label: "Users", path: "/admin/users", icon: Users },
        { label: "Reports", path: "/admin/reports", icon: BarChart3 },
      ]
    : [{ label: "Dashboard", path: "/dashboard", icon: LayoutDashboard }];

  return (
    <>
      <nav className="navbar navbar-expand-lg sticky-top qh-navbar-glass py-2 px-3">
        <div className="container">
          <span
            className="navbar-brand fw-bold d-flex align-items-center gap-2"
            style={{ cursor: "pointer", color: "var(--qh-ink)" }}
            onClick={() => navigate(homeRoute)}
          >
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3 text-white"
              style={{
                width: 36,
                height: 36,
                background: "linear-gradient(135deg, #4f46e5 0%, #0ea5e9 100%)",
              }}
            >
              <GraduationCap size={19} />
            </span>
            <span className="qh-heading fs-5">
              Quiz<span className="text-primary">Hub</span>
            </span>
            {isAdmin && (
              <span className="qh-badge qh-badge-primary ms-1">Admin</span>
            )}
          </span>

          <div className="d-none d-md-flex align-items-center gap-1 mx-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`qh-nav-link ${isActive ? "active" : ""}`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="d-flex align-items-center gap-2 ms-auto">
            <button
              className="btn btn-light border rounded-pill px-3 py-1.5 d-flex align-items-center gap-2 fw-medium"
              style={{ fontSize: "0.88rem" }}
              onClick={() => setShowProfile(true)}
            >
              <span
                className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center"
                style={{ width: 24, height: 24, fontSize: "0.75rem" }}
              >
                {(user?.username?.[0] || "U").toUpperCase()}
              </span>
              <span>{user?.username || "Profile"}</span>
            </button>

            <button
              className="btn btn-outline-danger rounded-pill px-3 py-1.5 d-flex align-items-center gap-1 fw-medium"
              style={{ fontSize: "0.88rem" }}
              onClick={handleLogout}
            >
              <LogOut size={15} />
              <span className="d-none d-sm-inline">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile quick nav */}
      {isAdmin && (
        <div className="d-flex d-md-none justify-content-center gap-1 py-2 px-3 bg-white border-bottom overflow-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`qh-nav-link ${isActive ? "active" : ""}`}
                style={{ fontSize: "0.82rem", whiteSpace: "nowrap" }}
              >
                <Icon size={14} />
                {item.label}
              </Link>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {showProfile && (
          <motion.div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center p-3"
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.5)",
              backdropFilter: "blur(4px)",
              zIndex: 1050,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowProfile(false)}
          >
            <motion.div
              className="qh-card p-4"
              style={{ width: "100%", maxWidth: 380 }}
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">Account Profile</h5>
                <button
                  className="btn btn-sm btn-light rounded-circle p-1"
                  onClick={() => setShowProfile(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="d-flex align-items-center gap-3 p-3 rounded-3 bg-light mb-3">
                <div
                  className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold fs-4"
                  style={{
                    width: 52,
                    height: 52,
                    background: "linear-gradient(135deg, #4f46e5 0%, #0ea5e9 100%)",
                  }}
                >
                  {(user?.username?.[0] || "U").toUpperCase()}
                </div>
                <div>
                  <div className="fw-bold fs-6">{user?.username}</div>
                  <span
                    className={`qh-badge ${
                      isAdmin ? "qh-badge-primary" : "qh-badge-success"
                    } mt-1`}
                  >
                    <Shield size={12} />
                    {isAdmin ? "Administrator" : "Student"}
                  </span>
                </div>
              </div>

              <div className="d-flex flex-column gap-2 mb-4 small text-secondary">
                <div className="d-flex align-items-center gap-2">
                  <User size={15} className="text-primary" />
                  <span>
                    <strong>Username:</strong> {user?.username}
                  </span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <Mail size={15} className="text-primary" />
                  <span>
                    <strong>Email:</strong> {user?.email || "Not provided"}
                  </span>
                </div>
              </div>

              <button
                className="btn btn-outline-secondary w-100 rounded-3"
                onClick={() => setShowProfile(false)}
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
