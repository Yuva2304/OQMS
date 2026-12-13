import { Link, useLocation } from "react-router-dom";
import { GraduationCap, ArrowRight } from "lucide-react";
import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function MyNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const { user } = useContext(AuthContext);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const dashboardPath =
    user?.is_superuser || user?.is_staff ? "/admin/dashboard" : "/dashboard";

  return (
    <nav
      className={`navbar navbar-expand-lg fixed-top py-3 ${
        scrolled ? "qh-navbar-glass shadow-sm" : "bg-transparent"
      }`}
      style={{ transition: "all 0.25s ease" }}
    >
      <div className="container">
        <Link
          to="/"
          className="navbar-brand fw-bold d-flex align-items-center gap-2 text-decoration-none"
          style={{ color: "var(--qh-ink)" }}
        >
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3 text-white"
            style={{
              width: 38,
              height: 38,
              background: "linear-gradient(135deg, #4f46e5 0%, #0ea5e9 100%)",
              boxShadow: "0 4px 12px rgba(79, 70, 229, 0.25)",
            }}
          >
            <GraduationCap size={20} />
          </span>
          <span className="qh-heading fs-5">
            Quiz<span className="text-primary">Hub</span>
          </span>
        </Link>

        <div className="d-flex align-items-center gap-2 ms-auto">
          {user ? (
            <Link
              to={dashboardPath}
              className="btn btn-primary rounded-pill px-4 d-inline-flex align-items-center gap-2"
            >
              Go to Dashboard <ArrowRight size={16} />
            </Link>
          ) : (
            <>
              {location.pathname !== "/login" && (
                <Link
                  to="/login"
                  className="btn btn-link text-decoration-none fw-semibold px-3"
                  style={{ color: "var(--qh-ink-secondary)" }}
                >
                  Sign In
                </Link>
              )}
              {location.pathname !== "/register" && (
                <Link
                  to="/register"
                  className="btn btn-primary rounded-pill px-4 d-inline-flex align-items-center gap-2"
                >
                  Get Started <ArrowRight size={16} />
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default MyNavbar;
