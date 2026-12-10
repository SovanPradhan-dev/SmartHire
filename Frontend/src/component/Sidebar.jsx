import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Mic,
  Code2,
  Trophy,
  User,
  Menu,
  ArrowLeft,
  LogOut,
} from "lucide-react";

const navItems = [
  { path: "/quiz", label: "Quiz", icon: FileText },
  { path: "/voice", label: "Voice Interview", icon: Mic },
  { path: "/compiler", label: "Code Compiler", icon: Code2 },
  { path: "/interviewer", label: "Leaderboard", icon: Trophy },
  { path: "/profile", label: "Profile", icon: User },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/signin");
  };

  const isActive = (path) => pathname === path;

  return (
    <>
      {/* Mobile overlay */}
      {!isCollapsed && (
        <div
          className="fixed inset-0 bg-black/50 z-[60] md:hidden"
          onClick={() => setIsCollapsed(true)}
        />
      )}

      {/* Sidebar - visible on desktop, collapsible on mobile */}
      <aside
        className={`z-[70] flex-shrink-0 border-r border-gray-800 bg-[#0a0a0a] transition-all duration-300 ${
          isCollapsed ? "w-16 md:w-16" : "w-64 md:w-64"
        }`}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-3 border-b border-gray-800 bg-[#0a0a0a]/80 backdrop-blur">
          {!isCollapsed && (
            <button
              onClick={() => setIsCollapsed(true)}
              className="text-gray-400 hover:text-white"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          {isCollapsed && (
            <button
              onClick={() => setIsCollapsed(false)}
              className="text-gray-400 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          {!isCollapsed && (
            <h1 className="flex items-center gap-2 text-white font-bold text-xl">
              <span className="text-green-400">S</span>mart
              <span className="text-cyan-400">H</span>ire
            </h1>
          )}
        </div>

        {/* Navigation */}
        <nav className="px-2 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setIsCollapsed(false);
                }}
                className={`flex w-full items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)] font-semibold"
                    : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${active ? "text-cyan-400" : "text-gray-500"}`} />
                {!isCollapsed && (
                  <span className={active ? "font-semibold text-white" : "text-gray-400"}>
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom - User info & actions */}
        <div className="mt-auto px-3 pb-4 border-t border-gray-800 bg-[#0a0a0a]/80 backdrop-blur">
          <div className="border-b border-gray-800 pb-3 mb-3">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-lg">
                {user?.username?.charAt(0) || "U"}
              </div>
              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {user?.username || "User"}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user?.email || ""}
                  </p>
                </div>
              )}
              <button
                onClick={handleLogout}
                className="text-xs text-red-400 hover:text-red-300 transition"
              >
                Logout
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => navigate("/profile")}
              className="px-2 py-2 rounded-lg bg-gray-800 text-xs text-gray-300 hover:bg-gray-700 hover:text-white transition border border-gray-700 flex flex-col items-center gap-1"
            >
              <User className="w-4 h-4 mb-0.5" />
              <span className={isCollapsed ? "hidden" : "block"}>Profile</span>
            </button>
            <button
              onClick={() => navigate("/interviewer")}
              className="px-2 py-2 rounded-lg bg-gray-800 text-xs text-gray-300 hover:bg-gray-700 hover:text-white transition border border-gray-700 flex flex-col items-center gap-1"
            >
              <Trophy className="w-4 h-4 mb-0.5" />
              <span className={isCollapsed ? "hidden" : "block"}>Leaderboard</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
