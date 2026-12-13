import React, { useEffect, useState, useRef, useCallback } from "react";
import API from "../utils/api";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import {
  Clock,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Trophy,
  AlertCircle,
} from "lucide-react";

export default function TakeQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(null);
  const [result, setResult] = useState(null);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  const submittedRef = useRef(submitted);
  submittedRef.current = submitted;

  useEffect(() => {
    API.get(`quizzes/${id}/`)
      .then((res) => {
        setQuiz(res.data);
        if (res.data.duration) setTimeLeft(res.data.duration * 60);
      })
      .catch(() => toast.error("Failed to load quiz"));
  }, [id]);

  const handleSubmit = useCallback(async () => {
    if (!quiz || submittedRef.current || !quiz.questions?.length) return;
    setSubmitted(true);
    submittedRef.current = true;

    const currentAnswers = answersRef.current;
    let correct = 0;
    quiz.questions.forEach((q) => {
      const selectedText = currentAnswers[q.id];
      const correctOpt = q.options.find((o) => o.is_correct);
      if (selectedText && selectedText === correctOpt?.text) correct++;
    });

    const finalScore = ((correct / quiz.questions.length) * 100).toFixed(1);
    setScore(finalScore);

    const answerPayload = Object.entries(currentAnswers)
      .map(([qid, text]) => {
        const question = quiz.questions.find((q) => q.id == qid);
        const selectedOption = question?.options.find((o) => o.text === text);
        return selectedOption
          ? { question: qid, selected_option: selectedOption.id }
          : null;
      })
      .filter(Boolean);

    try {
      const res = await API.post(`quizzes/${quiz.id}/submit/`, {
        answers: answerPayload,
      });
      setResult(res.data);
      toast.success(`Quiz submitted! Score: ${finalScore}%`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to record attempt");
    }
  }, [quiz]);

  useEffect(() => {
    if (!quiz || submitted || !quiz.questions?.length) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [quiz, submitted, handleSubmit]);

  const handleOptionSelect = (questionId, optionText) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionText }));
  };

  if (!quiz) {
    return (
      <div className="container py-5 text-center text-muted">
        Loading assessment...
      </div>
    );
  }

  if (quiz.has_attempted && !quiz.can_attempt && !submitted) {
    return (
      <div className="container py-5" style={{ maxWidth: 600 }}>
        <div className="qh-card p-5 text-center">
          <AlertCircle size={48} className="text-warning mb-3" />
          <h4 className="fw-bold mb-2">Assessment Locked</h4>
          <p className="text-muted mb-4">
            You have already completed <strong>{quiz.title}</strong>. Ask an
            administrator to enable a retake if you need to re-write this exam.
          </p>
          <button
            className="btn btn-primary rounded-pill px-4"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="container py-5" style={{ maxWidth: 600 }}>
        <div className="qh-card p-5 text-center">
          <AlertCircle size={48} className="text-warning mb-3" />
          <h4 className="fw-bold mb-2">No Questions Yet</h4>
          <p className="text-muted mb-4">
            This quiz does not have any questions configured yet.
          </p>
          <button
            className="btn btn-primary rounded-pill px-4"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const q = quiz.questions[currentIndex];
  const progress = ((currentIndex + 1) / quiz.questions.length) * 100;
  const answeredCount = Object.keys(answers).length;
  const isLowTime = timeLeft <= 60;

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      {/* Focused Exam Topbar */}
      {!submitted && (
        <div className="bg-white border-bottom sticky-top py-3 px-3">
          <div
            className="container d-flex justify-content-between align-items-center"
            style={{ maxWidth: 880 }}
          >
            <div>
              <div className="small text-muted">Active Assessment</div>
              <h6 className="fw-bold mb-0">{quiz.title}</h6>
            </div>

            <div className="d-flex align-items-center gap-3">
              <span className="small text-muted d-none d-sm-inline">
                Answered: <strong>{answeredCount}</strong>/{quiz.questions.length}
              </span>
              <div
                className={`qh-badge qh-mono fs-6 ${
                  isLowTime ? "qh-badge-danger" : "qh-badge-primary"
                }`}
              >
                <Clock size={16} />
                {Math.floor(timeLeft / 60)}:
                {(timeLeft % 60).toString().padStart(2, "0")}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container py-4 py-md-5 flex-grow-1" style={{ maxWidth: 880 }}>
        <motion.div
          className="qh-card p-4 p-md-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          {!submitted ? (
            <>
              {/* Progress */}
              <div className="d-flex justify-content-between small text-muted mb-2">
                <span>
                  Question <strong>{currentIndex + 1}</strong> of{" "}
                  {quiz.questions.length}
                </span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div
                className="progress mb-4"
                style={{ height: 8, borderRadius: 999 }}
              >
                <motion.div
                  className="progress-bar bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                  style={{ borderRadius: 999 }}
                />
              </div>

              {/* Question Navigator Pills */}
              <div className="d-flex flex-wrap gap-2 mb-4">
                {quiz.questions.map((item, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isAnswered = Boolean(answers[item.id]);
                  return (
                    <button
                      key={item.id || idx}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`btn btn-sm rounded-3 qh-mono ${
                        isCurrent
                          ? "btn-primary"
                          : isAnswered
                          ? "btn-success bg-opacity-75 text-white border-0"
                          : "btn-light border text-muted"
                      }`}
                      style={{ width: 36, height: 36, padding: 0 }}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Question Text */}
              <h4 className="fw-bold mb-4" style={{ lineHeight: 1.4 }}>
                {q.text}
              </h4>

              {/* Options */}
              <div className="d-flex flex-column gap-2 mb-4">
                {q.options.map((opt, i) => {
                  const selected = answers[q.id] === opt.text;
                  return (
                    <motion.label
                      key={opt.id || i}
                      className={`p-3 rounded-3 border d-flex align-items-center gap-3 ${
                        selected
                          ? "border-primary bg-primary bg-opacity-10 fw-semibold text-primary"
                          : "bg-white"
                      }`}
                      style={{ cursor: "pointer" }}
                      whileHover={{ scale: 1.005 }}
                      whileTap={{ scale: 0.995 }}
                    >
                      <input
                        type="radio"
                        name={`question-${q.id}`}
                        className="form-check-input m-0 flex-shrink-0"
                        checked={selected}
                        onChange={() => handleOptionSelect(q.id, opt.text)}
                      />
                      <span>{opt.text}</span>
                    </motion.label>
                  );
                })}
              </div>

              {/* Footer Controls */}
              <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                <button
                  onClick={() =>
                    currentIndex > 0 && setCurrentIndex(currentIndex - 1)
                  }
                  disabled={currentIndex === 0}
                  className="btn btn-outline-secondary rounded-pill px-4 d-flex align-items-center gap-2"
                >
                  <ArrowLeft size={16} /> Previous
                </button>

                {currentIndex === quiz.questions.length - 1 ? (
                  <button
                    onClick={handleSubmit}
                    className="btn btn-primary rounded-pill px-4 d-flex align-items-center gap-2"
                  >
                    <CheckCircle2 size={16} /> Submit Assessment
                  </button>
                ) : (
                  <button
                    onClick={() =>
                      currentIndex < quiz.questions.length - 1 &&
                      setCurrentIndex(currentIndex + 1)
                    }
                    className="btn btn-primary rounded-pill px-4 d-flex align-items-center gap-2"
                  >
                    Next <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-4"
            >
              <div
                className="rounded-circle bg-success bg-opacity-10 text-success d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: 72, height: 72 }}
              >
                <Trophy size={36} />
              </div>
              <h2 className="fw-bold qh-heading mb-2">Assessment Completed!</h2>
              <p className="text-muted mb-4">
                Your responses for <strong>{quiz.title}</strong> have been recorded.
              </p>

              <div className="row justify-content-center g-3 mb-4" style={{ maxWidth: 420, margin: "0 auto" }}>
                <div className="col-6">
                  <div className="p-3 rounded-3 bg-light border">
                    <div className="small text-muted">Final Score</div>
                    <div className="fs-3 fw-bold text-primary qh-mono">
                      {score}%
                    </div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-3 rounded-3 bg-light border">
                    <div className="small text-muted">Correct Answers</div>
                    <div className="fs-3 fw-bold text-success qh-mono">
                      {result ? `${result.correct}/${result.total}` : "—"}
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate("/dashboard")}
                className="btn btn-primary btn-lg rounded-pill px-5"
              >
                Return to Dashboard
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
