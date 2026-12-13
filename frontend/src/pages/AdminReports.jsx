import { useEffect, useState, useCallback } from "react";
import API from "../utils/api";
import {
  FileText,
  Search,
  BarChart3,
  RotateCcw,
  Lock,
  Unlock,
} from "lucide-react";
import { motion } from "framer-motion";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import DashboardNavbar from "../components/DashboardNavbar";
import { toast } from "react-toastify";

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    quiz: "",
    user: "",
    start_date: "",
    end_date: "",
  });

  const fetchReports = useCallback(async (activeFilters = filters) => {
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(activeFilters).filter(([, v]) => v !== "")
      );
      const params = new URLSearchParams(cleanParams).toString();
      const { data } = await API.get(
        `quizzes/reports/${params ? `?${params}` : ""}`
      );
      setReports(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching reports:", err);
      toast.error("Failed to load reports");
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchReports();
    const onFocus = () => fetchReports();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [fetchReports]);

  const handleReset = () => {
    const empty = { quiz: "", user: "", start_date: "", end_date: "" };
    setFilters(empty);
    fetchReports(empty);
  };

  const handleToggleRetake = async (attemptId) => {
    try {
      const res = await API.post(`quizzes/attempts/${attemptId}/toggle-retake/`);
      setReports((prev) =>
        prev.map((r) =>
          r.id === attemptId ? { ...r, can_retake: res.data.can_retake } : r
        )
      );
      toast.success(res.data.message);
    } catch (err) {
      console.error("Error toggling retake:", err);
      toast.error("Failed to update retake permission");
    }
  };

  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text("QuizHub — All Students Assessment Report", 14, 16);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(
        `Generated on ${new Date().toLocaleString()} | Total Attempts: ${reports.length}`,
        14,
        23
      );

      autoTable(doc, {
        startY: 28,
        head: [["#", "Student", "Quiz", "Score", "Correct/Total", "Retake", "Date"]],
        body: reports.map((r, i) => [
          i + 1,
          r.username || r.user?.username || "—",
          r.quiz_title || r.quiz?.title || "—",
          `${Number(r.score || 0).toFixed(2)}%`,
          `${r.correct_answers}/${r.total_questions}`,
          r.can_retake ? "Allowed" : "Locked",
          new Date(r.created_at).toLocaleString(),
        ]),
        styles: { fontSize: 9 },
        headStyles: { fillColor: [79, 70, 229] },
      });

      doc.save("quizhub_student_reports.pdf");
      toast.success("PDF report downloaded!");
    } catch (err) {
      console.error("PDF export failed:", err);
      toast.error("Failed to export PDF");
    }
  };

  const avgScore =
    reports.length > 0
      ? (
          reports.reduce((acc, r) => acc + Number(r.score || 0), 0) /
          reports.length
        ).toFixed(1)
      : "—";

  return (
    <>
      <DashboardNavbar />
      <div className="container py-5">
        <motion.div
          className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <span className="qh-badge qh-badge-primary mb-2">Analytics</span>
            <h2 className="fw-bold qh-heading mb-0 d-flex align-items-center gap-2">
              <BarChart3 size={24} className="text-primary" /> All Students Reports
            </h2>
          </div>

          <button
            className="btn btn-outline-danger rounded-pill px-4 d-inline-flex align-items-center gap-2"
            onClick={exportToPDF}
            disabled={reports.length === 0}
          >
            <FileText size={16} /> Export PDF
          </button>
        </motion.div>

        {/* Filters */}
        <div className="qh-card p-4 mb-4">
          <div className="row g-3 align-items-end">
            <div className="col-md-3">
              <label className="form-label small fw-medium">Quiz Title</label>
              <input
                type="text"
                className="form-control qh-input"
                placeholder="Filter by quiz..."
                value={filters.quiz}
                onChange={(e) => setFilters({ ...filters, quiz: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-medium">Student Username</label>
              <input
                type="text"
                className="form-control qh-input"
                placeholder="Filter by student..."
                value={filters.user}
                onChange={(e) => setFilters({ ...filters, user: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-medium">Start Date</label>
              <input
                type="date"
                className="form-control qh-input"
                value={filters.start_date}
                onChange={(e) =>
                  setFilters({ ...filters, start_date: e.target.value })
                }
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-medium">End Date</label>
              <input
                type="date"
                className="form-control qh-input"
                value={filters.end_date}
                onChange={(e) =>
                  setFilters({ ...filters, end_date: e.target.value })
                }
              />
            </div>
            <div className="col-md-2 d-flex gap-2">
              <button
                className="btn btn-primary w-100 rounded-3 d-flex align-items-center justify-content-center gap-1"
                onClick={() => fetchReports()}
              >
                <Search size={15} /> Filter
              </button>
              <button
                className="btn btn-light border rounded-3"
                onClick={handleReset}
                title="Reset filters"
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Summary strip */}
        <div className="d-flex flex-wrap gap-3 mb-3 small text-muted">
          <span>
            Total Attempts: <strong className="text-dark">{reports.length}</strong>
          </span>
          <span>&bull;</span>
          <span>
            Average Score:{" "}
            <strong className="text-primary">
              {avgScore === "—" ? "—" : `${avgScore}%`}
            </strong>
          </span>
        </div>

        {/* Table */}
        <div className="qh-table-wrapper shadow-sm">
          <div className="table-responsive">
            <table className="table qh-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Quiz</th>
                  <th>Score</th>
                  <th>Correct / Total</th>
                  <th>Date</th>
                  <th className="text-end">Exam Access</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center text-muted py-4">
                      Loading student reports...
                    </td>
                  </tr>
                ) : reports.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center text-muted py-4">
                      No attempt records found.
                    </td>
                  </tr>
                ) : (
                  reports.map((r, i) => {
                    const scoreVal = Number(r.score || 0);
                    const badgeClass =
                      scoreVal >= 75
                        ? "qh-badge-success"
                        : scoreVal >= 50
                        ? "qh-badge-warning"
                        : "qh-badge-danger";
                    return (
                      <tr key={r.id || i}>
                        <td className="text-muted qh-mono">{i + 1}</td>
                        <td className="fw-semibold">
                          {r.username || r.user?.username || "—"}
                        </td>
                        <td>{r.quiz_title || r.quiz?.title || "—"}</td>
                        <td>
                          <span className={`qh-badge ${badgeClass} qh-mono`}>
                            {scoreVal.toFixed(1)}%
                          </span>
                        </td>
                        <td className="qh-mono">
                          {r.correct_answers}/{r.total_questions}
                        </td>
                        <td className="text-muted small">
                          {new Date(r.created_at).toLocaleString()}
                        </td>
                        <td className="text-end">
                          <button
                            className={`btn btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1 ${
                              r.can_retake
                                ? "btn-outline-warning"
                                : "btn-outline-primary"
                            }`}
                            onClick={() => handleToggleRetake(r.id)}
                            title={
                              r.can_retake
                                ? "Click to lock this quiz again"
                                : "Click to allow student to re-write this exam"
                            }
                          >
                            {r.can_retake ? (
                              <>
                                <Unlock size={13} /> Retake Enabled
                              </>
                            ) : (
                              <>
                                <Lock size={13} /> Allow Retake
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
