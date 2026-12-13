import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../utils/api";
import DashboardNavbar from "../components/DashboardNavbar";
import {
  ArrowLeft,
  Clock,
  FileQuestion,
  Play,
  ShieldCheck,
  Lock,
} from "lucide-react";

export default function QuizDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await API.get(`quizzes/${id}/`);
        setQuiz(res.data);
      } catch (err) {
        console.error("Error loading quiz:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id]);

  const isLocked = quiz?.has_attempted && !quiz?.can_attempt;

  return (
    <>
      <DashboardNavbar />
      <div className="container py-5" style={{ maxWidth: 780 }}>
        <button
          className="btn btn-link text-decoration-none text-muted px-0 mb-3 d-inline-flex align-items-center gap-1"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        {loading ? (
          <div className="qh-card p-5 text-center text-muted">
            Loading quiz details...
          </div>
        ) : !quiz ? (
          <div className="qh-card p-5 text-center text-danger">
            Quiz not found.
          </div>
        ) : (
          <div className="qh-card p-4 p-md-5">
            <span className="qh-badge qh-badge-primary mb-2">
              Assessment Briefing
            </span>
            <h2 className="fw-bold qh-heading mb-2">{quiz.title}</h2>
            <p className="text-muted mb-4">
              {quiz.description ||
                "Read the instructions carefully before starting."}
            </p>

            <div className="row g-3 mb-4">
              <div className="col-sm-4">
                <div className="p-3 rounded-3 bg-light border">
                  <div className="small text-muted d-flex align-items-center gap-1 mb-1">
                    <Clock size={14} className="text-primary" /> Time Limit
                  </div>
                  <div className="fw-bold fs-5 qh-mono">{quiz.duration} mins</div>
                </div>
              </div>
              <div className="col-sm-4">
                <div className="p-3 rounded-3 bg-light border">
                  <div className="small text-muted d-flex align-items-center gap-1 mb-1">
                    <FileQuestion size={14} className="text-primary" /> Questions
                  </div>
                  <div className="fw-bold fs-5 qh-mono">
                    {quiz.questions?.length || 0}
                  </div>
                </div>
              </div>
              <div className="col-sm-4">
                <div className="p-3 rounded-3 bg-light border">
                  <div className="small text-muted d-flex align-items-center gap-1 mb-1">
                    <ShieldCheck size={14} className="text-success" /> Format
                  </div>
                  <div className="fw-bold fs-5">Multiple Choice</div>
                </div>
              </div>
            </div>

            {isLocked ? (
              <div className="p-3 rounded-3 bg-warning bg-opacity-10 text-dark border border-warning small mb-4 d-flex align-items-center gap-2">
                <Lock size={18} className="text-warning flex-shrink-0" />
                <span>
                  You have already completed this quiz (Score:{" "}
                  <strong>{Number(quiz.last_score ?? 0).toFixed(1)}%</strong>).
                  Contact an administrator if you need permission to re-write it.
                </span>
              </div>
            ) : (
              <div className="p-3 rounded-3 bg-primary bg-opacity-10 text-primary small mb-4">
                The countdown timer begins immediately once you start. Your
                answers are automatically submitted if the timer reaches 00:00.
              </div>
            )}

            <button
              className="btn btn-primary btn-lg rounded-pill px-4 d-inline-flex align-items-center gap-2"
              onClick={() => navigate(`/quiz/${quiz.id}/take`)}
              disabled={!quiz.questions?.length || isLocked}
            >
              {isLocked ? (
                <>
                  <Lock size={18} /> Already Attempted
                </>
              ) : (
                <>
                  <Play size={18} />
                  {quiz.questions?.length
                    ? quiz.has_attempted
                      ? "Retake Timed Quiz"
                      : "Start Timed Quiz"
                    : "No Questions Available"}
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
