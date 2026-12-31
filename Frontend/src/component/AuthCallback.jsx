import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { saveSession, clearSession, hasValidSession } from "../services/session";

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    const token = searchParams.get("token");
    const urlError = searchParams.get("error");

    if (urlError) {
      clearSession();
      setError(`Google sign-in failed: ${urlError}`);
      const t = setTimeout(() => navigate("/signin"), 2500);
      return () => clearTimeout(t);
    }

    if (!token) {
      clearSession();
      setError("No token received from Google. Please try again.");
      const t = setTimeout(() => navigate("/signin"), 2500);
      return () => clearTimeout(t);
    }

    saveSession(token);

    // Hydrate user the same way email/password login does
    axios
      .get(`${(import.meta.env.VITE_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "")}/user/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => { 
        saveSession(token, { ...res.data, token });
        navigate("/", { replace: true });
      })
      .catch(() => {
        // If the token was rejected (401) the interceptor cleared the
        // session - send the user to sign-in. Network hiccups keep it.
        navigate(hasValidSession() ? "/" : "/signin?expired=1", {
          replace: true,
        });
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
