import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Home from "./pages/Home";
import MyNavbar from "./components/MyNavbar";
import Footer from "./components/Footer";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminQuizManager from "./pages/AdminQuizManager";
import QuizDetail from "./pages/QuizDetail";
import TakeQuiz from "./pages/TakeQuiz";
import AdminUsers from "./pages/AdminUsers";
import AdminReports from "./pages/AdminReports";
import RequireRole from "./components/RequireRole";

function App() {
  const location = useLocation();

  const hideNavbarRoutes = [
    "/dashboard",
    "/admin",
    "/quiz",
  ];

  const shouldShowNavbar = !hideNavbarRoutes.some((route) =>
    location.pathname.startsWith(route)
  );

  const isQuizTake = /^\/quiz\/\d+\/take$/.test(location.pathname);

  return (
    <div className="d-flex flex-column min-vh-100">
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />
      {shouldShowNavbar && <MyNavbar />}

      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/dashboard"
            element={
              <RequireRole allowedRoles={["user", "staff", "admin"]}>
                <Dashboard />
              </RequireRole>
            }
          />
          <Route
            path="/quiz/:id"
            element={
              <RequireRole allowedRoles={["user", "staff", "admin"]}>
                <QuizDetail />
              </RequireRole>
            }
          />
          <Route
            path="/quiz/:id/take"
            element={
              <RequireRole allowedRoles={["user", "staff", "admin"]}>
                <TakeQuiz />
              </RequireRole>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <RequireRole allowedRoles={["admin", "staff"]}>
                <AdminDashboard />
              </RequireRole>
            }
          />
          <Route
            path="/admin/quizzes"
            element={
              <RequireRole allowedRoles={["admin", "staff"]}>
                <AdminQuizManager />
              </RequireRole>
            }
          />
          <Route
            path="/admin/users"
            element={
              <RequireRole allowedRoles={["admin", "staff"]}>
                <AdminUsers />
              </RequireRole>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <RequireRole allowedRoles={["admin", "staff"]}>
                <AdminReports />
              </RequireRole>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isQuizTake && <Footer />}
    </div>
  );
}

export default App;
