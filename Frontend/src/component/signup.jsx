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
    <div className="min-h-screen flex items-center justify-center bg-[#050505]">
      <div className="w-full max-w-[450px] bg-[#0a0a0a] border border-gray-800 rounded-2xl p-8 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
        
        <h2 className="text-white text-2xl font-bold mb-6 text-center">
          Create Account
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col space-y-5">

          <div className="flex flex-col">
            <label className="text-gray-400 mb-1.5 text-sm font-medium">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0d0d0d] text-white border border-gray-700 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
              placeholder="john_doe"
              required
            />
          </div>

          <div className="flex flex-col">
            <label className="text-gray-400 mb-1.5 text-sm font-medium">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0d0d0d] text-white border border-gray-700 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
              placeholder="name@company.com"
              required
            />
          </div>

          <div className="flex flex-col">
            <label className="text-gray-400 mb-1.5 text-sm font-medium">Password</label>
            <input
              type="password"
              value={password}
              onChange={handlePasswordChange}
              className="w-full px-4 py-3 rounded-xl bg-[#0d0d0d] text-white border border-gray-700 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
              required
            />
            {password && (
              <span className={`text-xs mt-1.5 font-medium ${strength === "Strong" ? "text-green-400" : strength === "Medium" ? "text-yellow-400" : "text-red-400"}`}>
                Password strength: {strength}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl font-bold text-white transition-all hover:scale-[1.02] shadow-[0_0_20px_rgba(34,211,238,0.4)] bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"
          >
            Sign Up
          </button>

          <button
            type="button"
            onClick={() => navigate("/signin")}
            className="w-full py-3.5 rounded-xl font-bold text-gray-300 transition-all hover:scale-[1.02] bg-gray-800 border border-gray-700 hover:bg-gray-700"
          >
            Already have an account? Sign In
          </button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-800" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-4 bg-[#0a0a0a] text-gray-500">
                Or continue with
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-3.5 rounded-xl font-bold text-gray-900 transition-all hover:scale-[1.02] bg-white border border-gray-600 hover:bg-gray-100 shadow-lg"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66-1.33-.3-2.52-.79-3.53-1.32v-2.05c1.38.41 2.72.68 4.04.68 2.17 0 4.02-1.13 5.12-2.89v2.21c0 .78-.07 1.53-.2 2.25h-3.57c-.26-1.36-1.04-2.52-2.21-3.31v-2.77h3.57c2.08 1.92 3.28 4.74 3.28 8.09z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.61 0 3.09.59 4.23 1.56v2.83c-1.04.77-2.21 1.32-3.53 1.67V12c-2.17 0-4.02 1.13-5.12 2.89H3.57V7.81c0-2.08 1.13-4.02 2.89-5.12C7.54 4.02 10.03 3 13 3c2.97 0 5.46.98 7.28 2.66-1.33.3-2.52.79-3.53 1.32V7.81c-1.38-.41-2.72-.68-4.04-.68-2.17 0-4.02 1.13-5.12 2.89v2.21z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66-1.33-.3-2.52-.79-3.53-1.32v-2.05c1.38.41 2.72.68 4.04.68 2.17 0 4.02-1.13 5.12-2.89v2.21c0 .78-.07 1.53-.2 2.25h-3.57c-.26-1.36-1.04-2.52-2.21-3.31v-2.77h3.57c2.08 1.92 3.28 4.74 3.28 8.09z"
              />
            </svg>
            Continue with Google
          </button>
        </form>

        <p className="mt-6 text-center text-gray-400 text-sm">
          Already have an account?{" "}
          <button
            onClick={() => navigate("/signin")}
            className="text-cyan-400 hover:text-cyan-300 font-medium underline"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
};

export default Signup;
