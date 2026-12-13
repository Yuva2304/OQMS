import React, { useEffect, useState } from "react";
import DashboardNavbar from "../components/DashboardNavbar";
import API from "../utils/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Trash2,
  Edit2,
  Save,
  X,
  Clock,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";
import { toast } from "react-toastify";

export default function AdminQuizManager() {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newQuiz, setNewQuiz] = useState({
    title: "",
    description: "",
    duration: "",
  });

  useEffect(() => {
    fetchQuizzes();
    const onFocus = () => fetchQuizzes();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const fetchQuizzes = async () => {
    try {
      const res = await API.get("quizzes/");
      setQuizzes(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load quizzes");
    }
  };

  const handleQuizSelect = async (quiz) => {
    try {
      const res = await API.get(`quizzes/${quiz.id}/`);
      setSelectedQuiz(res.data);
      setQuestions(res.data.questions || []);
    } catch {
      toast.error("Failed to load quiz details");
    }
  };

  const handleAddQuestion = () => {
    setQuestions([
      ...questions,
      {
        text: "",
        options: [
          { text: "", is_correct: false },
          { text: "", is_correct: false },
          { text: "", is_correct: false },
          { text: "", is_correct: false },
        ],
      },
    ]);
  };

  const handleQuestionChange = (qIndex, field, value) => {
    const updated = [...questions];
    updated[qIndex][field] = value;
    setQuestions(updated);
  };

  const handleOptionChange = (qIndex, oIndex, field, value) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex][field] = value;
    setQuestions(updated);
  };

  const handleDeleteQuestion = async (qIndex) => {
    const target = questions[qIndex];
    if (target?.id && selectedQuiz) {
      try {
        await API.delete(`quizzes/${selectedQuiz.id}/questions/${target.id}/`);
      } catch {
        toast.error("Failed to delete question from server");
        return;
      }
    }
    const updated = [...questions];
    updated.splice(qIndex, 1);
    setQuestions(updated);
    toast.info("Question removed");
  };

  const handleSaveQuiz = async () => {
    if (!selectedQuiz) return toast.error("No quiz selected");

    try {
      await API.put(`quizzes/${selectedQuiz.id}/`, {
        title: selectedQuiz.title,
        description: selectedQuiz.description,
        duration: selectedQuiz.duration,
      });

      for (const q of questions) {
        const payload = {
          text: q.text,
          options: (q.options || []).map((o) => ({
            text: o.text,
            is_correct: !!o.is_correct,
          })),
        };

        if (q.id) {
          await API.put(`quizzes/${selectedQuiz.id}/questions/${q.id}/`, payload);
        } else {
          await API.post(`quizzes/${selectedQuiz.id}/questions/`, payload);
        }
      }

      const refresh = await API.get(`quizzes/${selectedQuiz.id}/`);
      setSelectedQuiz(refresh.data);
      setQuestions(refresh.data.questions || []);
      fetchQuizzes();
      toast.success("Quiz saved successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save quiz");
    }
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("quizzes/", newQuiz);
      toast.success("Quiz created successfully!");
      setShowModal(false);
      setNewQuiz({ title: "", description: "", duration: "" });
      fetchQuizzes();
      setSelectedQuiz(res.data);
      setQuestions([]);
    } catch {
      toast.error("Failed to create quiz");
    }
  };

  const handleDeleteQuiz = async (id) => {
    if (!window.confirm("Are you sure you want to delete this quiz?")) return;
    try {
      await API.delete(`quizzes/${id}/`);
      toast.success("Quiz deleted successfully!");
      fetchQuizzes();
      if (selectedQuiz?.id === id) {
        setSelectedQuiz(null);
        setQuestions([]);
      }
    } catch {
      toast.error("Failed to delete quiz");
    }
  };

  return (
    <>
      <DashboardNavbar />

      <div className="container py-5">
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
          <div>
            <span className="qh-badge qh-badge-primary mb-2">Quiz Builder</span>
            <h2 className="fw-bold qh-heading mb-0">Manage Quizzes</h2>
          </div>
          <button
            className="btn btn-primary rounded-pill px-4 d-inline-flex align-items-center gap-2"
            onClick={() => setShowModal(true)}
          >
            <Plus size={18} /> Create Quiz
          </button>
        </div>

        <div className="row g-4">
          {/* Quiz Sidebar */}
          <div className="col-lg-4">
            <div className="qh-card p-3">
              <h6 className="fw-bold text-uppercase small text-muted px-2 mb-3">
                All Quizzes ({quizzes.length})
              </h6>
              {quizzes.length === 0 ? (
                <p className="text-muted small px-2">No quizzes created yet.</p>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {quizzes.map((quiz) => {
                    const active = selectedQuiz?.id === quiz.id;
                    return (
                      <div
                        key={quiz.id}
                        className={`p-3 rounded-3 border d-flex justify-content-between align-items-center ${
                          active
                            ? "bg-primary text-white border-primary"
                            : "bg-light text-dark"
                        }`}
                        style={{ cursor: "pointer", transition: "all 0.15s ease" }}
                        onClick={() => handleQuizSelect(quiz)}
                      >
                        <div className="text-truncate me-2">
                          <div className="fw-semibold text-truncate">{quiz.title}</div>
                          <div
                            className={`small ${
                              active ? "text-white-50" : "text-muted"
                            }`}
                          >
                            <Clock size={12} className="me-1" />
                            {quiz.duration} mins &bull; {quiz.questions?.length ?? 0} Qs
                          </div>
                        </div>
                        <button
                          className={`btn btn-sm border-0 ${
                            active ? "text-white" : "text-danger"
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteQuiz(quiz.id);
                          }}
                          title="Delete quiz"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Quiz Editor */}
          <div className="col-lg-8">
            {selectedQuiz ? (
              <div className="qh-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
                  <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                    <Edit2 size={18} className="text-primary" />
                    Edit Quiz
                  </h5>
                  <button
                    className="btn btn-primary rounded-pill px-4 d-inline-flex align-items-center gap-2"
                    onClick={handleSaveQuiz}
                  >
                    <Save size={16} /> Save Changes
                  </button>
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-md-8">
                    <label className="form-label small fw-medium">Quiz Title</label>
                    <input
                      type="text"
                      className="form-control qh-input"
                      value={selectedQuiz.title}
                      onChange={(e) =>
                        setSelectedQuiz({ ...selectedQuiz, title: e.target.value })
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-medium">
                      Duration (mins)
                    </label>
                    <input
                      type="number"
                      className="form-control qh-input"
                      value={selectedQuiz.duration}
                      onChange={(e) =>
                        setSelectedQuiz({
                          ...selectedQuiz,
                          duration: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-medium">Description</label>
                    <textarea
                      className="form-control qh-input"
                      rows={2}
                      value={selectedQuiz.description || ""}
                      onChange={(e) =>
                        setSelectedQuiz({
                          ...selectedQuiz,
                          description: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold mb-0">
                    Questions ({questions.length})
                  </h6>
                  <button
                    className="btn btn-outline-primary btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1"
                    onClick={handleAddQuestion}
                  >
                    <Plus size={15} /> Add Question
                  </button>
                </div>

                {questions.length === 0 ? (
                  <div className="p-4 rounded-3 bg-light text-center text-muted small">
                    No questions yet. Click &ldquo;Add Question&rdquo; to start building.
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {questions.map((q, qIdx) => (
                      <div key={q.id || qIdx} className="p-3 rounded-3 border bg-light">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="qh-badge qh-badge-primary">
                            Question {qIdx + 1}
                          </span>
                          <button
                            className="btn btn-sm btn-outline-danger border-0"
                            onClick={() => handleDeleteQuestion(qIdx)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <input
                          type="text"
                          className="form-control qh-input mb-3 bg-white"
                          placeholder="Enter question text..."
                          value={q.text}
                          onChange={(e) =>
                            handleQuestionChange(qIdx, "text", e.target.value)
                          }
                        />

                        <div className="row g-2">
                          {(q.options || []).map((opt, oIdx) => (
                            <div key={oIdx} className="col-md-6">
                              <div className="input-group input-group-sm">
                                <span
                                  className="input-group-text bg-white"
                                  title="Mark as correct answer"
                                >
                                  <input
                                    type="checkbox"
                                    className="form-check-input mt-0"
                                    checked={!!opt.is_correct}
                                    onChange={(e) =>
                                      handleOptionChange(
                                        qIdx,
                                        oIdx,
                                        "is_correct",
                                        e.target.checked
                                      )
                                    }
                                  />
                                </span>
                                <input
                                  type="text"
                                  className={`form-control ${
                                    opt.is_correct ? "border-success" : ""
                                  }`}
                                  placeholder={`Option ${oIdx + 1}`}
                                  value={opt.text}
                                  onChange={(e) =>
                                    handleOptionChange(qIdx, oIdx, "text", e.target.value)
                                  }
                                />
                                {opt.is_correct && (
                                  <span className="input-group-text bg-success text-white border-success">
                                    <CheckCircle2 size={14} />
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="qh-card p-5 text-center text-muted">
                <ClipboardList size={42} className="text-primary mb-3 opacity-75" />
                <h5 className="fw-bold text-dark mb-1">Select a quiz to edit</h5>
                <p className="small mb-0">
                  Choose a quiz from the left panel or create a new one.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Quiz Modal */}
      <AnimatePresence>
        {showModal && (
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
            onClick={() => setShowModal(false)}
          >
            <motion.div
              className="qh-card p-4 w-100"
              style={{ maxWidth: 460 }}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">Create New Quiz</h5>
                <button
                  className="btn btn-sm btn-light rounded-circle p-1"
                  onClick={() => setShowModal(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateQuiz}>
                <div className="mb-3">
                  <label className="form-label small fw-medium">Title</label>
                  <input
                    required
                    className="form-control qh-input"
                    placeholder="e.g. JavaScript Fundamentals"
                    value={newQuiz.title}
                    onChange={(e) =>
                      setNewQuiz({ ...newQuiz, title: e.target.value })
                    }
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-medium">Description</label>
                  <textarea
                    className="form-control qh-input"
                    rows={3}
                    placeholder="Short overview of this assessment..."
                    value={newQuiz.description}
                    onChange={(e) =>
                      setNewQuiz({ ...newQuiz, description: e.target.value })
                    }
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label small fw-medium">
                    Duration (minutes)
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    className="form-control qh-input"
                    placeholder="15"
                    value={newQuiz.duration}
                    onChange={(e) =>
                      setNewQuiz({ ...newQuiz, duration: e.target.value })
                    }
                  />
                </div>
                <div className="d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-light rounded-pill px-4"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-pill px-4"
                  >
                    Create Quiz
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
