import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Mic,
  Code2,
  Trophy,
  User,
  Settings,
  LogOut,
  Menu,
  ArrowLeft,
} from "lucide-react";

const navItems = [
  { path: "/", label: "Home", icon: LayoutDashboard },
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

  const isActive = (path) => {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile overlay */}
      {!isCollapsed && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setIsCollapsed(true)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0a0a0a] border-r border-gray-800 transition-all duration-300 ${
          isCollapsed ? "-translate-x-full" : "translate-x-0"
        } md:translate-x-0 md:!-translate-x-full`}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <button
            onClick={() => setIsCollapsed((prev) => !prev)}
            className="md:hidden text-gray-400 hover:text-white"
          >
            {isCollapsed ? (
              <ArrowLeft className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
          <h1 className="text-white font-bold text-xl flex items-center gap-2">
            <span className="text-green-400">S</span>mart<span className="text-cyan-400">H</span>ire
          </h1>
        </div>

        <nav className="mt-6 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  if (!pathname.startsWith("/md")) setIsCollapsed(false);
                }}
                className={`flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                    : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className={active ? "font-semibold" : "font-normal"}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto px-4 pb-6">
          <div className="border-t border-gray-800 pt-4 mb-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 flex items-center justify-center text-white font-bold shadow-lg">
                {user?.username?.charAt(0) || "U"}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white truncate">
                  {user?.username || "User"}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user?.email || ""}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="text-xs text-red-400 hover:text-red-300 transition"
              >
                Logout
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center">
              <button
                onClick={() => navigate("/profile")}
                className="px-3 py-2 rounded-lg bg-gray-800 text-xs text-gray-300 hover:bg-gray-700 hover:text-white transition border border-gray-700"
              >
                Profile
              </button>
              <button
                onClick={() => navigate("/interviewer")}
                className="px-3 py-2 rounded-lg bg-gray-800 text-xs text-gray-300 hover:bg-gray-700 hover:text-white transition border border-gray-700"
              >
                Leaderboard
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
