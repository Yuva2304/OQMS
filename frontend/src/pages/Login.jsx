import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, User, Lock, ArrowRight, GraduationCap } from "lucide-react";
import { motion } from "framer-motion";
import API from "../utils/api";
import { toast } from "react-toastify";
import { AuthContext } from "../context/AuthContext";

const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;

export default function Login() {
  const navigate = useNavigate();
  const { setUser } = useContext(AuthContext);

  const [form, setForm] = useState({ username: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e = {};
    if (!usernameRegex.test(form.username))
      e.username = "Username must be 3–20 characters (letters, numbers, underscore).";
    if (!form.password) e.password = "Password is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted errors.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await API.post("login/", {
        username: form.username,
        password: form.password,
      });

      const { access, refresh, user } = res.data;

      localStorage.setItem("access_token", access);
      localStorage.setItem("refresh_token", refresh);
      localStorage.setItem("user", JSON.stringify(user));
      setUser(user);

      toast.success("Welcome back! Redirecting...");

      setTimeout(() => {
        if (user?.is_superuser || user?.is_staff) {
          navigate("/admin/dashboard");
        } else {
          navigate("/dashboard");
        }
      }, 600);
    } catch (err) {
      console.error("Login error:", err);
      let message = "Invalid username or password.";
      if (err?.response?.data) {
        if (typeof err.response.data === "string") {
          message = err.response.data;
        } else if (err.response.data.detail) {
          message = err.response.data.detail;
        } else if (err.response.data.non_field_errors) {
          message = err.response.data.non_field_errors[0];
        } else {
          const firstKey = Object.keys(err.response.data)[0];
          const val = err.response.data[firstKey];
          message = Array.isArray(val) ? `${firstKey}: ${val[0]}` : `${firstKey}: ${val}`;
        }
      }
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="container d-flex align-items-center justify-content-center py-5"
      style={{ minHeight: "calc(100vh - 80px)", paddingTop: "6rem" }}
    >
      <motion.div
        className="qh-card overflow-hidden w-100"
        style={{ maxWidth: 920 }}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="row g-0">
          {/* Left Accent Panel */}
          <div
            className="col-md-5 d-none d-md-flex flex-column justify-content-between p-5 text-white"
            style={{
              background: "linear-gradient(145deg, #4f46e5 0%, #0ea5e9 100%)",
            }}
          >
            <div>
              <div className="d-flex align-items-center gap-2 mb-4">
                <GraduationCap size={28} />
                <span className="fw-bold fs-4 qh-heading">QuizHub</span>
              </div>
              <h3 className="fw-bold mb-3">Welcome back!</h3>
              <p className="opacity-75 mb-0">
                Sign in to access your assessments, review past scores, and track
                your learning progress.
              </p>
            </div>
            <div className="small opacity-75">
              Secured with JWT Authentication
            </div>
          </div>

          {/* Right Form */}
          <div className="col-md-7 p-4 p-md-5 bg-white">
            <h3 className="fw-bold mb-1 qh-heading">Sign in to your account</h3>
            <p className="text-muted small mb-4">
              Enter your credentials to continue
            </p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label className="form-label fw-medium small">Username</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <User size={16} className="text-muted" />
                  </span>
                  <input
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    className={`form-control qh-input border-start-0 ${
                      errors.username ? "is-invalid" : ""
                    }`}
                    placeholder="Enter your username"
                  />
                  <div className="invalid-feedback">{errors.username}</div>
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label fw-medium small">Password</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <Lock size={16} className="text-muted" />
                  </span>
                  <input
                    name="password"
                    type={showPwd ? "text" : "password"}
                    value={form.password}
                    onChange={handleChange}
                    className={`form-control qh-input border-start-0 border-end-0 ${
                      errors.password ? "is-invalid" : ""
                    }`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="btn btn-light border border-start-0"
                    onClick={() => setShowPwd((s) => !s)}
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <div className="invalid-feedback">{errors.password}</div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary w-100 py-2 rounded-3 d-flex align-items-center justify-content-center gap-2"
              >
                {submitting ? "Signing in..." : "Sign In"}
                {!submitting && <ArrowRight size={16} />}
              </button>

              <p className="text-center text-muted small mt-4 mb-0">
                Don&apos;t have an account?{" "}
                <Link to="/register" className="fw-semibold text-primary text-decoration-none">
                  Create one
                </Link>
              </p>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
