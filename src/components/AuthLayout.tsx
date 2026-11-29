import type { ReactNode } from "react";
import { Coins } from "lucide-react";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-sm sm:min-h-[calc(100vh-4rem)] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#f5e9c9] p-10 lg:flex xl:p-14">
          <div className="relative z-10 flex items-center gap-3">
            <img
              src="/ic-app-icon.png"
              alt=""
              className="h-11 w-11 rounded-full"
            />
            <span className="font-display text-2xl font-medium text-slate-900">
              Caishen
            </span>
          </div>

          <div className="relative z-10 max-w-md">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-red-700">
              Personal finance, made clear
            </p>
            <h2 className="font-display text-5xl font-medium leading-[1.05] tracking-tight text-slate-900 xl:text-6xl">
              Know where your money goes.
            </h2>
            <p className="mt-5 max-w-sm text-base leading-7 text-slate-700">
              Track spending, monthly budgets, and repayments in one place.
            </p>
          </div>

          <div
            aria-hidden="true"
            className="absolute -bottom-16 -right-10 flex h-72 w-72 items-center justify-center rounded-full border border-amber-700/20 bg-white/35"
          >
            <div className="flex h-48 w-48 items-center justify-center rounded-full border border-amber-700/25 bg-white/45">
              <Coins size={88} strokeWidth={1} className="text-amber-700" />
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-2 py-8 sm:px-8 lg:px-12">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <img
                src="/ic-app-icon.png"
                alt=""
                className="h-10 w-10 rounded-full"
              />
              <span className="font-display text-2xl font-medium text-slate-900">
                Caishen
              </span>
            </div>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
