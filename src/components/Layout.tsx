import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu, Plus, X } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { QuickLogSheet } from "../pages/QuickLogSheet/QuickLogSheet";

const navItems = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/transactions", label: "Transactions", end: false },
  { to: "/debts", label: "Debts", end: false },
  { to: "/budget", label: "Budget", end: false },
  { to: "/settings/categories", label: "Categories", end: false },
  { to: "/settings/accounts", label: "Accounts", end: false },
];

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? "bg-red-700 text-white" : "text-slate-600 hover:bg-slate-100"
  }`;

const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
    isActive ? "bg-red-700 text-white" : "text-slate-600 hover:bg-slate-100"
  }`;

export function Layout() {
  const { signOut } = useAuth();
  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navigateHome = () => {
    navigate("/");
  };

  const handleSignOut = () => {
    if (!window.confirm("Are you sure you want to log out?")) {
      return;
    }
    signOut();
  };

  useEffect(() => setMenuOpen(false), [location.pathname]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <button
            type="button"
            className="flex cursor-pointer items-center gap-2"
            onClick={navigateHome}
            aria-label="Caishen home"
          >
            <img
              src="/ic-app-icon.png"
              alt=""
              className="h-9 w-9 rounded-full"
            />
            <span className="font-display text-2xl font-medium tracking-tight text-slate-900">
              Caishen
            </span>
          </button>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
            <button
              onClick={handleSignOut}
              className="rounded-full px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
            >
              Log out
            </button>
          </nav>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="rounded p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {menuOpen && (
          <nav className="space-y-1 border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={mobileNavLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
            <button
              onClick={handleSignOut}
              className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Log out
            </button>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 pb-28 sm:px-6">
        <Outlet />
      </main>

      <button
        onClick={() => setQuickLogOpen(true)}
        aria-label="Add transaction"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-900/20 transition hover:bg-red-700 sm:bottom-7 sm:right-7"
      >
        <Plus size={24} />
      </button>

      {quickLogOpen && <QuickLogSheet onClose={() => setQuickLogOpen(false)} />}
    </div>
  );
}
