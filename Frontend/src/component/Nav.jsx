import React from "react";
import { useNavigate } from "react-router-dom";
import ProfileMenu from "./ProfileMenu";

const Nav = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/signin");
  };

  return (
    <nav className="w-full h-16 bg-[#050505]/80 backdrop-blur-md border-b border-gray-800 flex items-center justify-between px-6 sticky top-0 z-[50]">
      
      {/* Logo */}
      <h1
        className="text-white font-bold text-xl cursor-pointer flex items-center gap-2"
        onClick={() => navigate("/")}
      >
        <span className="text-cyan-400">S</span>mart<span className="text-green-400">H</span>ire
      </h1>

      {/* CENTER MENU */}
      <div className="hidden md:flex space-x-6">
        {["Home", "About", "Features", "Contact"].map((item) => (
          <button
            key={item}
            onClick={() => navigate(item === "Home" ? "/" : `/${item.toLowerCase()}`)}
            className="text-gray-300 text-sm font-medium hover:text-cyan-400 transition-colors"
          >
            {item}
          </button>
        ))}
      </div>

      {/* Right side */}
      <div className="flex items-center space-x-3">
        {user ? (
          <ProfileMenu handleLogout={handleLogout} />
        ) : (
          <>
            <button
              onClick={() => navigate("/signin")}
              className="px-4 py-2 rounded-xl font-medium text-gray-300 transition-all hover:bg-gray-800 bg-gray-800 border border-gray-700"
            >
              Sign In
            </button>

            <button
              onClick={() => navigate("/signup")}
              className="px-4 py-2 rounded-xl font-bold text-white transition-all hover:scale-[1.02] shadow-[0_0_20px_rgba(34,211,238,0.4)] bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"
            >
              Sign Up
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Nav;
