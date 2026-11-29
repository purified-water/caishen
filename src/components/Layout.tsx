import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  HandCoins,
  House,
  Landmark,
  LogOut,
  MoreHorizontal,
  Plus,
  Tags,
  Wallet,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { QuickLogSheet } from "../pages/QuickLogSheet/QuickLogSheet";

type NavItem = {
  to: string;
  label: string;
  mobileLabel?: string;
  end: boolean;
  Icon: typeof House;
};

const navItems: NavItem[] = [
  { to: "/", label: "Dashboard", end: true, Icon: House },
  {
    to: "/transactions",
    label: "Transactions",
    mobileLabel: "Activity",
    end: false,
    Icon: ArrowLeftRight,
  },
  { to: "/debts", label: "Debts", end: false, Icon: HandCoins },
  { to: "/budget", label: "Budget", end: false, Icon: Wallet },
  { to: "/settings/categories", label: "Categories", end: false, Icon: Tags },
  { to: "/settings/accounts", label: "Accounts", end: false, Icon: Landmark },
];

export function Layout() {
  const { signOut } = useAuth();
  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navigateHome = () => navigate("/");

  const handleSignOut = () => {
    if (!window.confirm("Are you sure you want to log out?")) return;
    signOut();
  };

  useEffect(() => setMenuOpen(false), [location.pathname]);

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white px-5 py-6 md:flex">
        <button
          type="button"
          className="flex items-center gap-3 px-2 text-left"
          onClick={navigateHome}
          aria-label="Caishen home"
        >
          <img src="/ic-app-icon.png" alt="" className="h-10 w-10 rounded-full" />
          <span className="font-display text-2xl font-medium tracking-tight text-slate-900">
            Caishen
          </span>
        </button>

        <button
          onClick={() => setQuickLogOpen(true)}
          className="mt-9 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
        >
          <Plus size={18} />
          Add transaction
        </button>

        <nav aria-label="Primary navigation" className="mt-9 space-y-1">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Your money
          </p>
          {navItems.map(({ to, label, end, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-red-50 text-red-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`
              }
            >
              <Icon size={18} strokeWidth={1.8} />
              {label}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={handleSignOut}
          className="mt-auto flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <LogOut size={18} />
          Log out
        </button>
      </aside>

      <div className="min-h-screen md:pl-64">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
          <div className="flex items-center justify-between">
            <button
              type="button"
              className="flex items-center gap-2"
              onClick={navigateHome}
              aria-label="Caishen home"
            >
              <img src="/ic-app-icon.png" alt="" className="h-8 w-8 rounded-full" />
              <span className="font-display text-xl font-medium text-slate-900">
                Caishen
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Close more navigation" : "More navigation"}
              aria-expanded={menuOpen}
              className="rounded-full p-2 text-slate-600 hover:bg-slate-100"
            >
              <MoreHorizontal size={22} />
            </button>
          </div>
          {menuOpen && (
            <nav
              aria-label="More navigation"
              className="absolute right-3 top-full mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
            >
              {navItems.slice(4).map(({ to, label, Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? "bg-red-50 text-red-700"
                        : "text-slate-600 hover:bg-slate-100"
                    }`
                  }
                >
                  <Icon size={17} />
                  {label}
                </NavLink>
              ))}
              <button
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                <LogOut size={17} />
                Log out
              </button>
            </nav>
          )}
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 pb-32 sm:px-6 md:py-9 md:pb-10 xl:px-10">
          <Outlet />
        </main>
      </div>

      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 items-end border-t border-slate-200 bg-white/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden"
      >
        {navItems.slice(0, 2).map(({ to, label, mobileLabel, end, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-1 text-[10px] font-medium ${
                isActive ? "text-red-700" : "text-slate-500"
              }`
            }
          >
            <Icon size={19} strokeWidth={1.8} />
            <span className="truncate">{mobileLabel ?? label}</span>
          </NavLink>
        ))}
        <button
          onClick={() => setQuickLogOpen(true)}
          aria-label="Add transaction"
          className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-600 text-white shadow-md shadow-red-900/20"
        >
          <Plus size={23} />
        </button>
        {navItems.slice(2, 4).map(({ to, label, end, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-1 text-[10px] font-medium ${
                isActive ? "text-red-700" : "text-slate-500"
              }`
            }
          >
            <Icon size={19} strokeWidth={1.8} />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      {quickLogOpen && <QuickLogSheet onClose={() => setQuickLogOpen(false)} />}
    </div>
  );
}
