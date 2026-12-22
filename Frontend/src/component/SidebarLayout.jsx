import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";
import Sidebar from "./Sidebar";
import Footer from "./footer.jsx";

const SECTION_LABELS = {
  "/quiz": "Quiz",
  "/voice": "Voice Interview",
  "/compiler": "Code Compiler",
  "/interviewer": "Leaderboard",
  "/profile": "Profile",
  "/result": "Match Result",
};

export default function SidebarLayout({ children }) {
  const [navOpen, setNavOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const sectionLabel = SECTION_LABELS[pathname] || "SmartHire";
  const initial = user?.username?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="app-shell flex overflow-hidden bg-gray-950 text-white">
      <Sidebar mobileOpen={navOpen} onClose={() => setNavOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <div className="flex h-12 shrink-0 items-center gap-3 border-b border-gray-800 bg-[#0a0a0a] px-3 md:hidden">
          <button
            onClick={() => setNavOpen(true)}
            aria-label="Open navigation"
            className="grid h-9 w-9 place-items-center rounded-lg border border-gray-800 bg-gray-900 text-gray-300 transition hover:text-white active:scale-95"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="truncate text-sm font-semibold">{sectionLabel}</span>
          <button
            onClick={() => navigate("/profile")}
            aria-label="Open profile"
            className="ml-auto grid h-8 w-8 shrink-0 place-items-center rounded-full bg-green-500 text-xs font-bold text-white"
          >
            {initial}
          </button>
        </div>

        <main className="relative flex-1 overflow-y-auto bg-gray-950">
          {children}
          <Footer />
        </main>
      </div>
    </div>
  );
}
