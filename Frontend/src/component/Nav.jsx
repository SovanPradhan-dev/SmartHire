import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import ProfileMenu from "./ProfileMenu";

const LINKS = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "Features", path: "/features" },
  { label: "Contact", path: "/contact" },
];

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
};

const Nav = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const user = getUser();

  /* Close the mobile menu whenever the route changes */
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/signin");
  };

  const isActive = (path) => pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-800 bg-black/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-3 sm:px-6">
        {/* Logo */}
        <button
          onClick={() => navigate("/")}
          aria-label="SmartHire home"
          className="shrink-0 text-lg font-bold tracking-tight text-white transition hover:opacity-90"
        >
          Smart<span className="text-green-400">Hire</span>
        </button>

        {/* Desktop center menu */}
        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((item) => (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`
                relative text-sm transition
                after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:bg-green-500
                after:shadow-[0_0_10px_#22c55e] after:transition-all after:content-['']
                ${
                  isActive(item.path)
                    ? "text-green-400 after:w-full"
                    : "text-gray-300 after:w-0 hover:text-green-400 hover:after:w-full"
                }
              `}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 sm:gap-4">
          {user ? (
            <ProfileMenu handleLogout={handleLogout} />
          ) : (
            <>
              <button
                onClick={() => navigate("/signin")}
                className="hidden rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white shadow-[0_0_8px_rgba(59,130,246,0.7)] transition hover:bg-blue-700 sm:inline-flex"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate("/signup")}
                className="rounded-lg bg-green-600 px-3 py-1.5 text-sm text-white shadow-[0_0_8px_rgba(34,197,94,0.7)] transition hover:bg-green-700"
              >
                Sign Up
              </button>
            </>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="grid h-9 w-9 place-items-center rounded-lg border border-gray-800 bg-gray-900 text-gray-300 transition hover:text-white active:scale-95 md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      <div
        className={`overflow-hidden border-gray-800 transition-[max-height,opacity] duration-300 md:hidden ${
          menuOpen ? "max-h-96 border-t opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="space-y-1 bg-black/95 px-3 py-3">
          {LINKS.map((item) => (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`block w-full rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
                isActive(item.path)
                  ? "bg-green-500/10 text-green-400"
                  : "text-gray-300 hover:bg-gray-900 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}

          {!user && (
            <button
              onClick={() => navigate("/signin")}
              className="mt-1 block w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 sm:hidden"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Nav;
