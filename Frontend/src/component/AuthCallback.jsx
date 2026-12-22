import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    const token = searchParams.get("token");
    const urlError = searchParams.get("error");

    if (urlError) {
      setError(`Google sign-in failed: ${urlError}`);
      const t = setTimeout(() => navigate("/signin"), 2500);
      return () => clearTimeout(t);
    }

    if (!token) {
      setError("No token received from Google. Please try again.");
      const t = setTimeout(() => navigate("/signin"), 2500);
      return () => clearTimeout(t);
    }

    localStorage.setItem("token", token);

    // Hydrate user the same way email/password login does
    axios
      .get(`${(import.meta.env.VITE_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "")}/user/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        localStorage.setItem(
          "user",
          JSON.stringify({ ...res.data, token })
        );
        navigate("/", { replace: true });
      })
      .catch(() => {
        // Token is still valid for ProtectedRoute; profile fetch is best-effort
        navigate("/", { replace: true });
      });
  }, [searchParams, navigate]);

  return (
    <div className="screen-minus-nav flex items-center justify-center bg-gray-950 px-4 py-8">
      <div className="w-full max-w-[400px] rounded-2xl border border-gray-700 bg-black p-6 text-center shadow-lg sm:p-8">
        {error ? (
          <p className="text-red-400">{error}</p>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-green-400 border-t-transparent" />
            <p className="text-white">Signing you in with Google…</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthCallback;
