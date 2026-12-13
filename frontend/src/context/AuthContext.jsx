import React, { createContext, useState, useEffect } from "react";
import API from "../utils/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [loading, setLoading] = useState(true);

  // Save tokens & user info to localStorage
  const saveAuthData = (access, refresh, userData) => {
    localStorage.setItem("access_token", access);
    localStorage.setItem("refresh_token", refresh);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  // Login user
  const login = async (username, password) => {
    try {
      const res = await API.post("token/", { username, password });
      const { access, refresh } = res.data;

      // Fetch user profile
      const profileRes = await API.get("auth/user/", {
        headers: { Authorization: `Bearer ${access}` },
      });

      saveAuthData(access, refresh, profileRes.data);

      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      toast.error("Invalid credentials. Try again!");
    }
  };

  // Logout user
  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
    toast.info("You’ve been logged out.");
  };

  // Try to refresh token on first load
  const checkAuth = async () => {
    const refresh = localStorage.getItem("refresh_token");
    if (!refresh) {
      setLoading(false);
      return;
    }

    try {
      const res = await API.post("token/refresh/", { refresh });
      const access = res.data.access;
      localStorage.setItem("access_token", access);

      // Fetch current user data
      const profileRes = await API.get("auth/user/", {
        headers: { Authorization: `Bearer ${access}` },
      });

      setUser(profileRes.data);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  if (loading) return <div className="text-center mt-5">Loading...</div>;

  return (
    <AuthContext.Provider value={{ user,setUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
