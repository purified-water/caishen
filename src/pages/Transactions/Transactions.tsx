import { useEffect, useRef, useState } from "react";
import { ListFilter } from "lucide-react";
import { SelectField } from "../../components/SelectField";
import { formatMonthLabel } from "../../lib/month";
import { TransactionRow } from "./components/TransactionRow";
import { useTransactionsViewModel } from "./Transactions.viewModel";

export function Transactions() {
  const {
    budgets,
    categories,
    accounts,
    monthlyBudgetId,
    setMonthlyBudgetId,
    categoryId,
    setCategoryId,
    accountId,
    setAccountId,
    searchInput,
    setSearchInput,
    transactions,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useTransactionsViewModel();

  const sentinelRef = useRef<HTMLDivElement>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-red-700">
            Your activity
          </p>
          <h1 className="page-title">Transactions</h1>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search notes..."
            aria-label="Search transaction notes"
            className="min-w-0 flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-sm sm:w-56 sm:flex-none"
          />
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls="transaction-filters"
            className="flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-white md:hidden"
          >
            <ListFilter size={16} />
            Filters
          </button>
        </div>
      </div>

      <div
        id="transaction-filters"
        className={`${filtersOpen ? "grid" : "hidden"} grid-cols-1 gap-2 sm:grid-cols-2 md:flex md:flex-wrap`}
      >
        <SelectField
          value={monthlyBudgetId}
          onChange={(e) => setMonthlyBudgetId(e.target.value)}
          wrapperClassName="w-full md:w-44"
        >
          <option value="">All months</option>
          {budgets.map((b) => (
            <option key={b.id} value={b.id}>
              {formatMonthLabel(b.month.slice(0, 7))}
            </option>
          ))}
        </SelectField>

        <SelectField
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          wrapperClassName="w-full md:w-48"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>

        <SelectField
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          wrapperClassName="w-full md:w-44"
        >
          <option value="">All accounts</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="overflow-x-auto md:rounded-2xl md:bg-white md:shadow-sm">
        <table className="w-full md:min-w-[760px]">
          <thead className="hidden md:table-header-group">
            <tr className="border-b border-slate-200 bg-slate-100 text-left">
              <th className="px-3 py-2 text-xs font-medium uppercase text-slate-500">
                Date
              </th>
              <th className="px-3 py-2 text-xs font-medium uppercase text-slate-500">
                Type
              </th>
              <th className="px-3 py-2 text-xs font-medium uppercase text-slate-500">
                Category
              </th>
              <th className="px-3 py-2 text-xs font-medium uppercase text-slate-500">
                Account
              </th>
              <th className="px-3 py-2 text-right text-xs font-medium uppercase text-slate-500">
                Amount
              </th>
              <th className="px-3 py-2 text-xs font-medium uppercase text-slate-500">
                Note
              </th>
              <th className="w-16 px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <TransactionRow key={t.id} transaction={t} />
            ))}
          </tbody>
        </table>

        <div ref={sentinelRef} className="h-4" />
        {isFetchingNextPage && (
          <p className="px-3 py-3 text-center text-xs text-slate-400">
            Loading more...
          </p>
        )}
        {isLoading ? (
          <p className="px-3 py-4 text-sm text-slate-500">Loading...</p>
        ) : transactions.length === 0 ? (
          <p className="px-3 py-4 text-sm text-slate-500">
            No transactions yet.
          </p>
        ) : null}
      </div>
    </div>
  );
}
