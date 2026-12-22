import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Signup = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [strength, setStrength] = useState("");

  const checkStrength = (pwd) => {
    if (pwd.length < 6) return "Weak";
    if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) return "Strong";
    return "Medium";
  };

  const handlePasswordChange = (e) => {
    const pwd = e.target.value;
    setPassword(pwd);
    setStrength(checkStrength(pwd));
  };

  const handleGoogleLogin = () => {
    window.location.href = `${(import.meta.env.VITE_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "")}/user/google`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${(import.meta.env.VITE_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "")}/user/signup`, {
        username,
        email,
        password,
      });

      const res = await axios.post(`${(import.meta.env.VITE_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "")}/user/signin`, {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/");
    } catch (err) {
      alert(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="screen-minus-nav flex items-center justify-center bg-gray-950 px-4 py-8">
      <div className="w-full max-w-[400px] rounded-2xl border border-gray-700 bg-black p-6 shadow-lg sm:p-8">
        <h2 className="mb-6 text-center text-2xl font-semibold text-white">
          Create Account
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
          <div className="flex flex-col">
            <label htmlFor="signup-username" className="mb-1 text-sm text-gray-300">
              Username
            </label>
            <input
              id="signup-username"
              type="text"
              autoComplete="username"
              placeholder="johndoe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="rounded border border-gray-600 bg-gray-900 px-3 py-2.5 text-white placeholder:text-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/40"
              required
            />
          </div>

          <div className="flex flex-col">
            <label htmlFor="signup-email" className="mb-1 text-sm text-gray-300">
              Email
            </label>
            <input
              id="signup-email"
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

          <div className="flex flex-col">
            <label htmlFor="signup-password" className="mb-1 text-sm text-gray-300">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              placeholder="Min. 6 characters"
              value={password}
              onChange={handlePasswordChange}
              className="rounded border border-gray-600 bg-gray-900 px-3 py-2.5 text-white placeholder:text-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/40"
              required
            />
            {password && (
              <span
                className={`mt-1 text-sm ${
                  strength === "Strong"
                    ? "text-green-400"
                    : strength === "Medium"
                      ? "text-yellow-400"
                      : "text-red-400"
                }`}
              >
                Password strength: {strength}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="rounded bg-green-600 py-2.5 font-medium text-white transition hover:bg-green-700 active:scale-[0.99]"
          >
            Sign Up
          </button>

          <button
            type="button"
            onClick={() => navigate("/signin")}
            className="rounded border border-green-500/40 bg-green-500/10 py-2.5 font-medium text-green-300 transition hover:bg-green-500/20 active:scale-[0.99]"
          >
            Already have an account? Sign In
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
          Already have an account?{" "}
          <button
            onClick={() => navigate("/signin")}
            className="font-medium text-green-400 underline hover:text-green-300"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
};

export default Signup;
