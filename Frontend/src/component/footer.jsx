import { useNavigate } from "react-router-dom";

const Footer = () => {
  const navigate = useNavigate();

  return (
    <footer className="w-full border-t border-green-500/40 bg-black text-gray-300 shadow-[0_-2px_20px_rgba(34,197,94,0.15)]">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-3 text-xs sm:px-6 sm:text-sm">
        {/* LEFT */}
        <span className="truncate">
          © 2026{" "}
          <span className="font-semibold text-green-400">Smart Hire</span>
        </span>

        {/* CENTER */}
        <span className="hidden md:block">All rights reserved</span>

        {/* RIGHT LINKS */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          {[
            { label: "Privacy", path: "/about" },
            { label: "Terms", path: "/about" },
            { label: "Contact", path: "/contact" },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className="transition hover:text-green-400 hover:drop-shadow-[0_0_6px_rgba(34,197,94,0.8)]"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
