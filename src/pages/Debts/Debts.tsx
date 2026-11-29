import { useState } from "react";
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
    <div className="flex flex-col gap-2 border-b border-slate-200 px-1 py-4 last:border-0 md:flex-row md:items-center md:justify-between md:gap-3">
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-3 md:block">
          <p className="truncate text-sm font-semibold text-slate-800">
            {transaction.counterparty_name || "Unnamed"}
          </p>
          <span className="shrink-0 whitespace-nowrap text-sm font-medium text-slate-800 md:hidden">
            {Number(transaction.amount).toLocaleString("en-US")}
          </span>
        </div>
        <p className="break-words text-xs text-slate-500 md:truncate">
          {transaction.date} · {transaction.from_account?.name ?? "—"}
          {transaction.description ? ` · ${transaction.description}` : ""}
        </p>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2 md:shrink-0 md:flex-nowrap">
        <span className="hidden whitespace-nowrap text-sm font-medium text-slate-800 md:inline">
          {Number(transaction.amount).toLocaleString("en-US")}
        </span>
        {actions.map((action) => (
          <button
            key={action.key}
            onClick={action.onClick}
            className={`min-h-10 shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold transition-colors md:min-h-0 md:py-1.5 ${actionButtonClass[action.variant]}`}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function DebtSection({
  title,
  transactions,
  emptyMessage,
  getDebtActions,
}: {
  title: string;
  transactions: TransactionWithRelations[];
  emptyMessage?: string;
  getDebtActions: (transaction: TransactionWithRelations) => DebtAction[];
}) {
  const [visibleCount, setVisibleCount] = useState(DEBT_PAGE_SIZE);
  const visibleTransactions = transactions.slice(0, visibleCount);

  return (
    <section className="border-t border-slate-300 pt-4">
      <h2 className="mb-1 font-display text-xl font-medium text-slate-900">
        {title} ({transactions.length})
      </h2>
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

  return (
    <div className="space-y-7">
      <h1 className="page-title">Debts</h1>

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : (
        <>
          <DebtSection
            title="Unpaid"
            transactions={unpaid}
            emptyMessage="Nobody owes you right now."
            getDebtActions={getDebtActions}
          />

          {noReturn.length > 0 && (
            <DebtSection
              title="No return"
              transactions={noReturn}
              getDebtActions={getDebtActions}
            />
          )}

          <DebtSection
            title="Paid"
            transactions={paid}
            emptyMessage="No settled debts yet."
            getDebtActions={getDebtActions}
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
                <select
                  value={settleDialog.accountId}
                  onChange={(e) => updateSettleAccountId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Select account</option>
                  {activeAccounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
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
