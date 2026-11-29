import { formatCurrency } from '../lib/chartFormat'

export function StatCard({
  label,
  value,
  tone,
  breakdown,
  subStat,
}: {
  label: string;
  value: number;
  tone?: "negative";
  breakdown?: { name: string; value: number }[];
  subStat?: { label: string; value: number };
}) {
  return (
    <div className="min-w-0 border-b border-slate-200 px-1 py-3 sm:border-b-0 sm:py-2">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</p>
      <p
        className={`mt-1 text-xl font-semibold tracking-tight sm:text-2xl ${tone === "negative" && value < 0 ? "text-red-600" : "text-slate-900"}`}
      >
        {formatCurrency(value)}
      </p>
      {breakdown && breakdown.length > 0 && (
        <div className="mt-1.5 space-y-0.5 border-t border-slate-100 pt-1.5">
          {breakdown.map((b) => (
            <p key={b.name} className="flex justify-between text-xs text-slate-500">
              <span className="truncate">{b.name}</span>
              <span className="ml-2 shrink-0">{formatCurrency(b.value)}</span>
            </p>
          ))}
        </div>
      )}
      {subStat && (
        <div className="mt-1.5 border-t border-slate-100 pt-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
            {subStat.label}
          </p>
          <p className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
            {formatCurrency(subStat.value)}
          </p>
        </div>
      )}
    </div>
  );
}
