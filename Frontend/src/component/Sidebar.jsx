import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FileText,
  Mic,
  Code2,
  Trophy,
  User,
  Menu,
  ArrowLeft,
  LogOut,
  X,
} from "lucide-react";

const navItems = [
  { path: "/quiz", label: "Quiz", icon: FileText },
  { path: "/voice", label: "Voice Interview", icon: Mic },
  { path: "/compiler", label: "Code Compiler", icon: Code2 },
  { path: "/interviewer", label: "Leaderboard", icon: Trophy },
  { path: "/profile", label: "Profile", icon: User },
];

export default function Sidebar({ mobileOpen = false, onClose = () => {} }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }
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
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Sidebar / mobile drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-[80] flex h-full w-72 flex-col border-r border-gray-800 bg-[#0a0a0a] transition-transform duration-300 md:static md:translate-x-0 md:transition-[width]
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        ${isCollapsed ? "md:w-16" : "md:w-64"}`}
      >
        {/* Header */}
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-gray-800 px-3">
          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="grid h-9 w-9 place-items-center rounded-lg text-gray-400 transition hover:bg-gray-800 hover:text-white md:hidden"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            onClick={() => setIsCollapsed((value) => !value)}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden h-9 w-9 place-items-center rounded-lg text-gray-400 transition hover:bg-gray-800 hover:text-white md:grid"
          >
            {isCollapsed ? <Menu className="h-5 w-5" /> : <ArrowLeft className="h-5 w-5" />}
          </button>

          <h1
            className={`truncate text-lg font-bold text-white ${
              isCollapsed ? "md:hidden" : ""
            }`}
          >
            Smart<span className="text-green-400">Hire</span>
          </h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  onClose();
                }}
                title={item.label}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all duration-200 ${
                  active
                    ? "border border-green-500/30 bg-green-500/20 font-semibold text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.15)]"
                    : "text-gray-400 hover:bg-gray-800/50 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    active ? "text-green-400" : "text-gray-500"
                  }`}
                />
                <span
                  className={`truncate ${isCollapsed ? "md:hidden" : ""} ${
                    active ? "font-semibold text-white" : ""
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Bottom - User info & actions */}
        <div className="mt-auto shrink-0 border-t border-gray-800 bg-[#0a0a0a]/80 p-3 backdrop-blur">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-gray-900/60 p-2.5">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-green-500 text-sm font-bold text-white shadow-[0_0_25px_rgba(34,197,94,0.4)]">
              {user?.username?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div
              className={`min-w-0 flex-1 ${isCollapsed ? "md:hidden" : ""}`}
            >
              <p className="truncate text-sm font-semibold text-white">
                {user?.username || "User"}
              </p>
              <p className="truncate text-xs text-gray-500">
                {user?.email || ""}
              </p>
            </div>
            <button
              onClick={handleLogout}
              aria-label="Log out"
              title="Log out"
              className={`rounded-lg p-2 text-red-400 transition hover:bg-red-500/10 hover:text-red-300 ${
                isCollapsed ? "md:hidden" : ""
              }`}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                navigate("/profile");
                onClose();
              }}
              className="flex flex-col items-center gap-1 rounded-lg border border-gray-700 bg-gray-800 px-2 py-2 text-xs text-gray-300 transition hover:bg-gray-700 hover:text-white"
            >
              <User className="h-4 w-4" />
              <span className={isCollapsed ? "md:hidden" : ""}>Profile</span>
            </button>
            <button
              onClick={() => {
                navigate("/interviewer");
                onClose();
              }}
              className="flex flex-col items-center gap-1 rounded-lg border border-gray-700 bg-gray-800 px-2 py-2 text-xs text-gray-300 transition hover:bg-gray-700 hover:text-white"
            >
              <Trophy className="h-4 w-4" />
              <span className={isCollapsed ? "md:hidden" : ""}>Leaderboard</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
