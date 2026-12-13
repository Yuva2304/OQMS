import React, { useEffect, useState } from "react";
import API from "../utils/api";
import {
  Trash2,
  Users,
  Search,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import DashboardNavbar from "../components/DashboardNavbar";
import { toast } from "react-toastify";
import { motion } from "framer-motion";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState("username");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 8;

  const fetchUsers = () => {
    API.get("admin/users/")
      .then((res) => setUsers(Array.isArray(res.data) ? res.data : []))
      .catch(() => toast.error("Failed to load users"));
  };

  useEffect(() => {
    fetchUsers();
    const onFocus = () => fetchUsers();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await API.delete(`admin/users/${id}/`);
      setUsers(users.filter((u) => u.id !== id));
      toast.success("User deleted successfully!");
    } catch {
      toast.error("Failed to delete user");
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase())
  );

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (sortField === "attempt_count") {
      return sortOrder === "asc"
        ? (a.attempt_count || 0) - (b.attempt_count || 0)
        : (b.attempt_count || 0) - (a.attempt_count || 0);
    }
    const fieldA = (a[sortField] || "").toString().toLowerCase();
    const fieldB = (b[sortField] || "").toString().toLowerCase();
    return sortOrder === "asc"
      ? fieldA.localeCompare(fieldB)
      : fieldB.localeCompare(fieldA);
  });

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = sortedUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.max(1, Math.ceil(sortedUsers.length / usersPerPage));

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) return null;
    return sortOrder === "asc" ? (
      <ChevronUp size={14} className="ms-1" />
    ) : (
      <ChevronDown size={14} className="ms-1" />
    );
  };

  return (
    <>
      <DashboardNavbar />
      <div className="container py-5">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
            <div>
              <span className="qh-badge qh-badge-primary mb-2">Directory</span>
              <h2 className="fw-bold qh-heading mb-0 d-flex align-items-center gap-2">
                <Users size={24} className="text-primary" /> Manage Users
              </h2>
            </div>

            <div className="input-group" style={{ maxWidth: 280 }}>
              <span className="input-group-text bg-white border-end-0">
                <Search size={16} className="text-muted" />
              </span>
              <input
                type="text"
                className="form-control qh-input border-start-0"
                placeholder="Search username or email..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>

          <div className="qh-table-wrapper shadow-sm">
            <div className="table-responsive">
              <table className="table qh-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th
                      onClick={() => handleSort("username")}
                      style={{ cursor: "pointer" }}
                    >
                      Username {renderSortIcon("username")}
                    </th>
                    <th
                      onClick={() => handleSort("email")}
                      style={{ cursor: "pointer" }}
                    >
                      Email {renderSortIcon("email")}
                    </th>
                    <th
                      onClick={() => handleSort("attempt_count")}
                      style={{ cursor: "pointer" }}
                    >
                      Quizzes Attempted {renderSortIcon("attempt_count")}
                    </th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentUsers.length > 0 ? (
                    currentUsers.map((user, index) => (
                      <tr key={user.id}>
                        <td className="text-muted qh-mono">
                          {indexOfFirstUser + index + 1}
                        </td>
                        <td className="fw-semibold">{user.username}</td>
                        <td className="text-muted">{user.email || "—"}</td>
                        <td>
                          <span className="qh-badge qh-badge-success qh-mono">
                            {user.attempt_count || 0}
                          </span>
                        </td>
                        <td className="text-end">
                          <button
                            className="btn btn-sm btn-outline-danger rounded-pill px-3"
                            onClick={() => handleDelete(user.id)}
                          >
                            <Trash2 size={14} className="me-1" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center text-muted py-4">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <span className="small text-muted">
                Page {currentPage} of {totalPages} ({sortedUsers.length} users)
              </span>
              <div className="d-flex gap-2">
                <button
                  className="btn btn-sm btn-light border rounded-pill px-3"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                >
                  <ChevronLeft size={16} /> Prev
                </button>
                <button
                  className="btn btn-sm btn-light border rounded-pill px-3"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </>
  );
}
