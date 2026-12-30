import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { saveSession } from "../services/session";

const Signin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const sessionExpired = searchParams.get("expired") === "1";

  useEffect(() => {
    const googleError = searchParams.get("error");
    if (googleError) {
      setError(`Google sign-in failed: ${googleError}`);
    }
  }, [searchParams]);

  const handleGoogleLogin = () => {
    window.location.href = `${(import.meta.env.VITE_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "")}/user/google`;
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post(`${(import.meta.env.VITE_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "")}/user/signin`, {
        email,
        password,
      });

      saveSession(res.data.token, res.data.user);

      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="screen-minus-nav flex items-center justify-center bg-gray-950 px-4 py-8">
      <div className="w-full max-w-[400px] rounded-2xl border border-gray-700 bg-black p-6 shadow-lg sm:p-8">
        <h2 className="mb-6 text-center text-2xl font-semibold text-white">
          Welcome Back
        </h2>

        {sessionExpired && (
          <div
            role="status"
            className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-center text-sm text-amber-300"
          >
            Your session expired. Please sign in again.
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
          {/* Email */}
          <div className="flex flex-col">
            <label htmlFor="signin-email" className="mb-1 text-sm text-gray-300">
              Email
            </label>
            <input
              id="signin-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded border border-gray-600 bg-gray-900 px-3 py-2.5 text-white placeholder:text-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/40"
              required
            />
          </div>

          {/* Password */}
          <div className="flex flex-col">
            <label htmlFor="signin-password" className="mb-1 text-sm text-gray-300">
              Password
            </label>
            <input
              id="signin-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded border border-gray-600 bg-gray-900 px-3 py-2.5 text-white placeholder:text-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/40"
              required
            />
          </div>

          {/* Error */}
          {error && (
            <p role="alert" className="text-center text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="rounded bg-green-600 py-2.5 font-medium text-white transition hover:bg-green-700 active:scale-[0.99]"
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={() => navigate("/signup")}
            className="rounded border border-green-500/40 bg-green-500/10 py-2.5 font-medium text-green-300 transition hover:bg-green-500/20 active:scale-[0.99]"
          >
            Create New Account
          </button>

          <div className="my-1 flex items-center gap-2">
            <div className="h-px flex-1 bg-gray-700" />
            <span className="text-sm text-gray-500">or</span>
            <div className="h-px flex-1 bg-gray-700" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="rounded bg-white py-2.5 font-medium text-gray-900 transition hover:bg-gray-200 active:scale-[0.99]"
          >
            Continue with Google
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          Don't have an account?{" "}
          <button
            onClick={() => navigate("/signup")}
            className="font-medium text-green-400 underline hover:text-green-300"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
};

export default Signin;
