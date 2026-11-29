import { X } from 'lucide-react'
import { MoneyInput } from '../../components/MoneyInput'
import type { TransactionType } from '../../types/database'
import type { QuickLogSheetProps } from './QuickLogSheet.types'
import { useQuickLogSheetViewModel } from './QuickLogSheet.viewModel'

const typeLabel: Record<TransactionType, string> = {
  expense: 'Expense',
  income: 'Income',
  transfer: 'Transfer',
}

export function QuickLogSheet({ onClose }: QuickLogSheetProps) {
  const {
    type,
    setType,
    date,
    setDate,
    amount,
    setAmount,
    description,
    setDescription,
    categoryInput,
    categoryError,
    categorySuggestions,
    showCategorySuggestions,
    setShowCategorySuggestions,
    handleCategoryInputChange,
    selectCategory,
    fromAccountId,
    setFromAccountId,
    toAccountId,
    setToAccountId,
    isDebtRelated,
    counterpartyName,
    setCounterpartyName,
    expectRepayment,
    setExpectRepayment,
    error,
    activeAccounts,
    handleSubmit,
    isSaving,
  } = useQuickLogSheetViewModel(onClose)

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 md:items-center md:p-4">
      <div className="app-surface max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl p-5 shadow-xl md:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-medium text-slate-900">
            Add transaction
          </h2>
          <button
            onClick={onClose}
            aria-label="Close add transaction"
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2">
            {(["expense", "income", "transfer"] as TransactionType[]).map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`flex-1 rounded-full px-3 py-2.5 text-sm font-semibold transition-colors ${
                    type === t
                      ? "bg-red-600 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {typeLabel[t]}
                </button>
              ),
            )}
          </div>

          {type === "transfer" ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0 space-y-1">
                <label className="text-sm font-medium text-slate-700">
                  From account
                </label>
                <select
                  value={fromAccountId}
                  onChange={(e) => setFromAccountId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base md:text-sm"
                >
                  <option value="">Select account</option>
                  {activeAccounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-0 space-y-1">
                <label className="text-sm font-medium text-slate-700">
                  To account
                </label>
                <select
                  value={toAccountId}
                  onChange={(e) => setToAccountId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base md:text-sm"
                >
                  <option value="">Select account</option>
                  {activeAccounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0 space-y-1">
                <label className="text-sm font-medium text-slate-700">
                  Account
                </label>
                <select
                  value={type === "expense" ? fromAccountId : toAccountId}
                  onChange={(e) =>
                    type === "expense"
                      ? setFromAccountId(e.target.value)
                      : setToAccountId(e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base md:text-sm"
                >
                  <option value="">Select account</option>
                  {activeAccounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="relative min-w-0 space-y-1">
                <label className="text-sm font-medium text-slate-700">
                  Category
                </label>
                <input
                  type="text"
                  value={categoryInput}
                  onChange={(e) => handleCategoryInputChange(e.target.value)}
                  onFocus={() => setShowCategorySuggestions(true)}
                  onBlur={() =>
                    setTimeout(() => setShowCategorySuggestions(false), 100)
                  }
                  placeholder="Type to search..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base md:text-sm"
                />
                {showCategorySuggestions && categorySuggestions.length > 0 && (
                  <ul className="absolute z-10 mt-1 max-h-40 w-full overflow-y-auto rounded border border-slate-200 bg-white shadow-lg">
                    {categorySuggestions.map((c) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => selectCategory(c)}
                          className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-100"
                        >
                          {c.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {categoryError && (
                  <p className="text-xs text-red-600">{categoryError}</p>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0 space-y-1">
              <label className="text-sm font-medium text-slate-700">
                Amount
              </label>
              <MoneyInput
                value={amount}
                onChange={setAmount}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base md:text-sm"
              />
            </div>
            <div className="min-w-0 space-y-1">
              <label className="text-sm font-medium text-slate-700">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-2 text-base md:text-sm"
              />
            </div>
          </div>

          <div className="min-w-0 space-y-1">
            <label className="text-sm font-medium text-slate-700">Note</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2 text-base md:text-sm"
            />
          </div>

          {isDebtRelated && (
            <div className="space-y-2 rounded-2xl bg-slate-100 p-4">
              <div className="min-w-0 space-y-1">
                <label className="text-sm font-medium text-slate-700">
                  Owed by
                </label>
                <input
                  type="text"
                  value={counterpartyName}
                  onChange={(e) => setCounterpartyName(e.target.value)}
                  placeholder="Who owes you this?"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base md:text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={expectRepayment}
                  onChange={(e) => setExpectRepayment(e.target.checked)}
                />
                Expect repayment
              </label>
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={isSaving}
            className="w-full rounded-full bg-red-600 px-3 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save transaction"}
          </button>
        </form>
      </div>
    </div>
  );
}
