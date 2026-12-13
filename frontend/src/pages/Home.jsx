import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Trophy,
  BarChart3,
} from "lucide-react";
import WhyChooseSection from "../components/WhyChooseSection";

function Home() {
  return (
    <>
      <header className="qh-hero-bg pt-5 pb-5" style={{ paddingTop: "7.5rem" }}>
        <div className="container py-5 mt-4">
          <div className="row align-items-center g-5">
            {/* Left Copy */}
            <motion.div
              className="col-lg-6"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="qh-badge qh-badge-primary mb-3">
                <Sparkles size={14} /> Modern Assessment Platform
              </span>

              <h1 className="display-4 fw-bold qh-heading mb-3" style={{ lineHeight: 1.12 }}>
                Master every topic with{" "}
                <span className="qh-gradient-text">smart timed quizzes.</span>
              </h1>

              <p className="lead text-secondary mb-4" style={{ fontSize: "1.1rem" }}>
                QuizHub empowers educators to build structured assessments and
                gives learners real-time feedback, instant scoring, and detailed
                performance analytics.
              </p>

              <div className="d-flex flex-wrap gap-3 mb-4">
                <Link
                  to="/register"
                  className="btn btn-primary btn-lg rounded-pill px-4 d-inline-flex align-items-center gap-2"
                >
                  Start Learning Free <ArrowRight size={18} />
                </Link>
                <Link
                  to="/login"
                  className="btn btn-outline-primary btn-lg rounded-pill px-4"
                >
                  Sign In
                </Link>
              </div>

              <div className="d-flex flex-wrap gap-4 pt-2 text-muted small">
                <span className="d-flex align-items-center gap-1">
                  <CheckCircle2 size={16} className="text-success" /> Instant Grading
                </span>
                <span className="d-flex align-items-center gap-1">
                  <CheckCircle2 size={16} className="text-success" /> Live Countdown
                </span>
                <span className="d-flex align-items-center gap-1">
                  <CheckCircle2 size={16} className="text-success" /> PDF Export Reports
                </span>
              </div>
            </motion.div>

            {/* Right Interactive Preview Card */}
            <motion.div
              className="col-lg-6"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.15 }}
            >
              <div className="qh-card p-4 position-relative">
                <div className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
                  <div>
                    <span className="qh-badge qh-badge-primary mb-1">
                      Live Assessment
                    </span>
                    <h5 className="fw-bold mb-0">Full-Stack Web Engineering</h5>
                  </div>
                  <div className="qh-badge qh-badge-warning qh-mono">
                    <Clock size={14} /> 14:28
                  </div>
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between small text-muted mb-1">
                    <span>Question 3 of 10</span>
                    <span>30% Complete</span>
                  </div>
                  <div className="progress" style={{ height: 8, borderRadius: 999 }}>
                    <div
                      className="progress-bar bg-primary"
                      style={{ width: "30%", borderRadius: 999 }}
                    />
                  </div>
                </div>

                <p className="fw-semibold mb-3" style={{ color: "var(--qh-ink)" }}>
                  Which HTTP status code indicates a resource was successfully created?
                </p>

                <div className="d-flex flex-column gap-2 mb-4">
                  {[
                    { label: "200 OK", selected: false },
                    { label: "201 Created", selected: true },
                    { label: "204 No Content", selected: false },
                  ].map((opt, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-3 border d-flex align-items-center justify-content-between ${
                        opt.selected
                          ? "border-primary bg-primary bg-opacity-10 fw-semibold text-primary"
                          : "bg-light"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {opt.selected && <CheckCircle2 size={18} className="text-primary" />}
                    </div>
                  ))}
                </div>

                <div className="row g-2 pt-2 border-top">
                  <div className="col-6">
                    <div className="p-2 rounded-3 bg-light d-flex align-items-center gap-2">
                      <Trophy size={18} className="text-success" />
                      <div className="small">
                        <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                          Avg. Score
                        </div>
                        <div className="fw-bold">92.4%</div>
                      </div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-2 rounded-3 bg-light d-flex align-items-center gap-2">
                      <BarChart3 size={18} className="text-primary" />
                      <div className="small">
                        <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                          Analytics
                        </div>
                        <div className="fw-bold">Real-Time</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </header>

      <WhyChooseSection />

      {/* Bottom CTA */}
      <section className="py-5">
        <div className="container">
          <div
            className="rounded-4 p-5 text-white text-center shadow-lg"
            style={{
              background: "linear-gradient(135deg, #4f46e5 0%, #0ea5e9 100%)",
            }}
          >
            <h2 className="fw-bold mb-2">Ready to test your knowledge?</h2>
            <p className="mb-4 opacity-75">
              Create your free account in seconds and take your first timed quiz.
            </p>
            <Link
              to="/register"
              className="btn btn-light btn-lg rounded-pill px-4 fw-semibold text-primary"
            >
              Create Free Account
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;
