import { useState } from "react";
import { SelectField } from "../../components/SelectField";
import type { TransactionWithRelations } from "../../types/database";
import type { DebtAction } from "./Debts.types";
import { useDebtsViewModel } from "./Debts.viewModel";

const DEBT_PAGE_SIZE = 10;

const actionButtonClass: Record<DebtAction["variant"], string> = {
  primary: "bg-red-600 text-white hover:bg-red-700",
  default: "border border-slate-300 text-slate-600 hover:bg-slate-100",
  danger: "border border-red-200 text-red-600 hover:bg-red-50",
};

function DebtRow({
  transaction,
  actions,
}: {
  transaction: TransactionWithRelations;
  actions: DebtAction[];
}) {
  return (
    <article className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-slate-900">
          {transaction.counterparty_name || "Unnamed"}
        </p>
        <p className="mt-1 break-words text-xs text-slate-500 sm:truncate">
          {transaction.date} · {transaction.from_account?.name ?? "—"}
          {transaction.description ? ` · ${transaction.description}` : ""}
        </p>
      </div>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 sm:justify-end">
        <span className="whitespace-nowrap text-lg font-semibold tracking-tight text-slate-900">
          {Number(transaction.amount).toLocaleString("en-US")}
        </span>
        {actions.map((action) => (
          <button
            key={action.key}
            onClick={action.onClick}
            className={`min-h-10 shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold transition-colors ${actionButtonClass[action.variant]}`}
          >
            {action.label}
          </button>
        ))}
      </div>
    </article>
  );
}

function DebtSection({
  title,
  transactions,
  emptyMessage,
  getDebtActions,
  active,
}: {
  title: string;
  transactions: TransactionWithRelations[];
  emptyMessage?: string;
  getDebtActions: (transaction: TransactionWithRelations) => DebtAction[];
  active: boolean;
}) {
  const [visibleCount, setVisibleCount] = useState(DEBT_PAGE_SIZE);
  const visibleTransactions = transactions.slice(0, visibleCount);

  return (
    <section className={`space-y-3 ${active ? "" : "hidden"}`} aria-hidden={!active}>
      <h2 className="font-display text-2xl font-medium text-slate-900">{title}</h2>
      {transactions.length === 0 ? (
        emptyMessage && (
          <p className="py-3 text-sm text-slate-500">{emptyMessage}</p>
        )
      ) : (
        <>
          {visibleTransactions.map((transaction) => (
            <DebtRow
              key={transaction.id}
              transaction={transaction}
              actions={getDebtActions(transaction)}
            />
          ))}
          {visibleCount < transactions.length && (
            <div className="border-t border-slate-200 pt-2">
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((count) =>
                    Math.min(count + DEBT_PAGE_SIZE, transactions.length),
                  )
                }
                className="min-h-10 rounded-full px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Show more
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export function Debts() {
  const {
    isLoading,
    unpaid,
    noReturn,
    paid,
    activeAccounts,
    settleDialog,
    error,
    closeSettleDialog,
    updateSettleAccountId,
    updateSettleDate,
    confirmSettle,
    isSettling,
    getDebtActions,
  } = useDebtsViewModel();
  const [activeStatus, setActiveStatus] = useState<"unpaid" | "noReturn" | "paid">("unpaid");

  const debtStatuses = [
    { id: "unpaid" as const, label: "Unpaid", count: unpaid.length },
    { id: "noReturn" as const, label: "No return", count: noReturn.length },
    { id: "paid" as const, label: "Paid", count: paid.length },
  ];

  return (
    <div className="space-y-7">
      <div className="border-b border-slate-200 pb-5">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-red-700">
          Money to follow up
        </p>
        <h1 className="page-title">Debts</h1>
      </div>

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            {debtStatuses.map((status) => (
              <button
                key={status.id}
                type="button"
                onClick={() => setActiveStatus(status.id)}
                aria-pressed={activeStatus === status.id}
                className={`rounded-2xl p-3 text-left transition-colors sm:p-4 ${
                  activeStatus === status.id
                    ? "bg-red-600 text-white shadow-md shadow-red-900/10"
                    : "bg-white text-slate-700 shadow-sm hover:bg-red-50"
                }`}
              >
                <span className="block truncate text-[10px] font-semibold uppercase tracking-wide sm:text-xs">
                  {status.label}
                </span>
                <span className="mt-1 block text-xl font-semibold tracking-tight sm:text-2xl">
                  {status.count}
                </span>
              </button>
            ))}
          </div>

          <DebtSection
            title="Unpaid"
            transactions={unpaid}
            emptyMessage="Nobody owes you right now."
            getDebtActions={getDebtActions}
            active={activeStatus === "unpaid"}
          />

          <DebtSection
            title="No return"
            transactions={noReturn}
            emptyMessage="No debts marked No return."
            getDebtActions={getDebtActions}
            active={activeStatus === "noReturn"}
          />

          <DebtSection
            title="Paid"
            transactions={paid}
            emptyMessage="No settled debts yet."
            getDebtActions={getDebtActions}
            active={activeStatus === "paid"}
          />
        </>
      )}

      {settleDialog && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 md:items-center md:p-4">
          <div className="app-surface w-full max-w-sm rounded-t-2xl p-5 shadow-xl md:rounded-2xl">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">
              Mark as paid
            </h2>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">
                  Received into account
                </label>
                <SelectField
                  value={settleDialog.accountId}
                  onChange={(e) => updateSettleAccountId(e.target.value)}
                  wrapperClassName="w-full"
                >
                  <option value="">Select account</option>
                  {activeAccounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </SelectField>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">
                  Date
                </label>
                <input
                  type="date"
                  value={settleDialog.date}
                  onChange={(e) => updateSettleDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex gap-2 pt-2">
                <button
                  onClick={closeSettleDialog}
                  className="flex-1 rounded-full border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmSettle}
                  disabled={isSettling}
                  className="flex-1 rounded-full bg-red-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  {isSettling ? "Saving..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
