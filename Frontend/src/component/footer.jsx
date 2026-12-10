import React from "react";
import { useNavigate } from "react-router-dom";

const Footer = () => {
  const navigate = useNavigate();

  return (
    <footer
      className="w-full border-t border-gray-800 bg-[#050505] text-gray-400 flex items-center justify-between px-6 text-sm py-6"
    >
      {/* LEFT */}
      <span className="text-white font-medium">
        © 2026 <span className="text-cyan-400 font-bold">Smart Hire</span>
      </span>

      {/* CENTER */}
      <span className="hidden md:block">
        All rights reserved
      </span>

      {/* RIGHT LINKS */}
      <div className="flex space-x-6">
        {[
          { label: "Privacy", path: "/privacy" },
          { label: "Terms", path: "/terms" },
          { label: "Contact", path: "/contact" },
        ].map((item) => (
          <button
            key={item.label}
            onClick={() => navigate(item.path)}
            className="text-sm hover:text-cyan-400 transition-colors"
          >
            {item.label}
          </button>
        ))}
      </div>
    </footer>
  );
};

export default Footer;
