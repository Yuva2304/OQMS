import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  ArrowRight,
  GraduationCap,
} from "lucide-react";
import { motion } from "framer-motion";
import API from "../utils/api";
import { toast } from "react-toastify";

const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.{8,}$)(?=.*[A-Z])(?=.*[a-z])(?=.*\d).*/;

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e = {};
    if (!usernameRegex.test(form.username))
      e.username = "3–20 chars: letters, numbers, or underscore only.";
    if (!emailRegex.test(form.email))
      e.email = "Enter a valid email address.";
    if (!passwordRegex.test(form.password))
      e.password = "Min 8 chars with uppercase, lowercase, and a number.";
    if (form.password !== form.confirm) e.confirm = "Passwords do not match.";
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
      await API.post("register/", {
        username: form.username,
        email: form.email,
        password: form.password,
        password2: form.confirm,
      });
      toast.success("Account created! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1000);
    } catch (err) {
      console.error(err);
      let message = "Registration failed.";
      if (err?.response?.data) {
        if (typeof err.response.data === "string") {
          message = err.response.data;
        } else if (err.response.data.detail) {
          message = err.response.data.detail;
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
        style={{ maxWidth: 940 }}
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
              <h3 className="fw-bold mb-3">Create your account</h3>
              <p className="opacity-75 mb-0">
                Join QuizHub to attempt timed quizzes, track your scores, and
                improve your skills.
              </p>
            </div>
            <div className="small opacity-75">
              Fast &bull; Free &bull; Instant Feedback
            </div>
          </div>

          {/* Right Form */}
          <div className="col-md-7 p-4 p-md-5 bg-white">
            <h3 className="fw-bold mb-1 qh-heading">Get started</h3>
            <p className="text-muted small mb-4">
              Fill in your details to create a student account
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
                    placeholder="Choose a username (e.g. alex_99)"
                  />
                  <div className="invalid-feedback">{errors.username}</div>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-medium small">Email</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <Mail size={16} className="text-muted" />
                  </span>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    className={`form-control qh-input border-start-0 ${
                      errors.email ? "is-invalid" : ""
                    }`}
                    placeholder="you@example.com"
                  />
                  <div className="invalid-feedback">{errors.email}</div>
                </div>
              </div>

              <div className="row g-3 mb-4">
                <div className="col-sm-6">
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
                      placeholder="Min 8 chars"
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

                <div className="col-sm-6">
                  <label className="form-label fw-medium small">Confirm Password</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <Lock size={16} className="text-muted" />
                    </span>
                    <input
                      name="confirm"
                      type={showConfirm ? "text" : "password"}
                      value={form.confirm}
                      onChange={handleChange}
                      className={`form-control qh-input border-start-0 border-end-0 ${
                        errors.confirm ? "is-invalid" : ""
                      }`}
                      placeholder="Repeat password"
                    />
                    <button
                      type="button"
                      className="btn btn-light border border-start-0"
                      onClick={() => setShowConfirm((s) => !s)}
                    >
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <div className="invalid-feedback">{errors.confirm}</div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary w-100 py-2 rounded-3 d-flex align-items-center justify-content-center gap-2"
              >
                {submitting ? "Creating account..." : "Create Account"}
                {!submitting && <ArrowRight size={16} />}
              </button>

              <p className="text-center text-muted small mt-4 mb-0">
                Already have an account?{" "}
                <Link to="/login" className="fw-semibold text-primary text-decoration-none">
                  Sign in
                </Link>
              </p>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
