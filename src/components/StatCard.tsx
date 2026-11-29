import { formatCurrency } from '../lib/chartFormat'

type StatCardVariant = 'balance' | 'income' | 'budget' | 'expense' | 'leftover' | 'focus'

export function StatCard({
  label,
  value,
  tone,
  breakdown,
  subStat,
  variant = 'balance',
  className = '',
}: {
  label: string;
  value: number;
  tone?: "negative";
  breakdown?: { name: string; value: number }[];
  subStat?: { label: string; value: number };
  variant?: StatCardVariant;
  className?: string;
}) {
  return (
    <article className={`metric-card metric-card--${variant} ${className}`}>
      <p className={`metric-label text-[11px] font-semibold uppercase tracking-[0.12em] ${variant === 'focus' ? 'text-amber-100' : 'text-slate-500'}`}>
        {label}
      </p>
      <p
        className={`metric-value mt-2 text-2xl font-semibold tracking-tight sm:text-3xl ${
          variant === 'focus'
            ? 'text-white'
            : tone === "negative" && value < 0
              ? "text-red-600"
              : "text-slate-900"
        }`}
      >
        {formatCurrency(value)}
      </p>
      {breakdown && breakdown.length > 0 && (
        <div className={`metric-divider mt-4 space-y-1 border-t pt-3 ${variant === 'focus' ? 'border-white/25' : 'border-slate-200'}`}>
          {breakdown.map((b) => (
            <p key={b.name} className={`metric-detail flex justify-between gap-2 text-xs ${variant === 'focus' ? 'text-white' : 'text-slate-600'}`}>
              <span className="truncate">{b.name}</span>
              <span className="ml-2 shrink-0">{formatCurrency(b.value)}</span>
            </p>
          ))}
        </div>
      )}
      {subStat && (
        <div className={`metric-divider mt-4 border-t pt-3 ${variant === 'focus' ? 'border-white/25' : 'border-slate-200'}`}>
          <p className={`metric-label text-[11px] font-semibold uppercase tracking-[0.1em] ${variant === 'focus' ? 'text-amber-100' : 'text-slate-500'}`}>
            {subStat.label}
          </p>
          <p className={`metric-detail mt-1 text-xl font-semibold tracking-tight ${variant === 'focus' ? 'text-white' : 'text-slate-900'}`}>
            {formatCurrency(subStat.value)}
          </p>
        </div>
      )}
    </article>
  );
}
