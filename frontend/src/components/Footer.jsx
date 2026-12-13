import { GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-white border-top py-4 mt-auto">
      <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
        <div className="d-flex align-items-center gap-2">
          <GraduationCap size={20} className="text-primary" />
          <span className="fw-bold qh-heading" style={{ color: "var(--qh-ink)" }}>
            QuizHub
          </span>
          <span className="text-muted small ms-2">
            Online Quiz Management System
          </span>
        </div>

        <div className="d-flex align-items-center gap-4 small text-muted">
          <Link to="/" className="text-decoration-none text-muted">
            Home
          </Link>
          <Link to="/login" className="text-decoration-none text-muted">
            Sign In
          </Link>
          <Link to="/register" className="text-decoration-none text-muted">
            Register
          </Link>
          <span>&copy; {new Date().getFullYear()} QuizHub</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
