import { useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";
import { MoneyInput } from "../../components/MoneyInput";
import { SelectField } from "../../components/SelectField";
import type { TransactionType } from "../../types/database";
import type { QuickLogSheetProps } from "./QuickLogSheet.types";
import { useQuickLogSheetViewModel } from "./QuickLogSheet.viewModel";

const typeLabel: Record<TransactionType, string> = {
  expense: "Expense",
  income: "Income",
  transfer: "Transfer",
};

export function QuickLogSheet({ onClose }: QuickLogSheetProps) {
  const categoryInputRef = useRef<HTMLInputElement>(null);
  const [categoryDropdownPosition, setCategoryDropdownPosition] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
  } | null>(null);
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
  } = useQuickLogSheetViewModel(onClose);

  useLayoutEffect(() => {
    if (!showCategorySuggestions || categorySuggestions.length === 0) {
      setCategoryDropdownPosition(null);
      return;
    }

    const updateDropdownPosition = () => {
      const input = categoryInputRef.current;
      if (!input) return;

      const inputRect = input.getBoundingClientRect();
      const spaceBelow = window.innerHeight - inputRect.bottom - 8;
      const spaceAbove = inputRect.top - 8;
      const placeAbove = spaceBelow < 160 && spaceAbove > spaceBelow;
      const maxHeight = Math.max(
        0,
        Math.min(192, placeAbove ? spaceAbove : spaceBelow),
      );

      setCategoryDropdownPosition({
        top: placeAbove ? inputRect.top - maxHeight - 4 : inputRect.bottom + 4,
        left: inputRect.left,
        width: inputRect.width,
        maxHeight,
      });
    };

    updateDropdownPosition();
    window.addEventListener("resize", updateDropdownPosition);
    window.addEventListener("scroll", updateDropdownPosition, true);

    return () => {
      window.removeEventListener("resize", updateDropdownPosition);
      window.removeEventListener("scroll", updateDropdownPosition, true);
    };
  }, [showCategorySuggestions, categorySuggestions.length]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 backdrop-blur-[2px] md:items-center md:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-log-title"
        className="w-full max-w-lg overflow-hidden rounded-t-[1.75rem] bg-white shadow-2xl md:rounded-[1.75rem]"
      >
        <div className="max-h-[92dvh] overflow-y-auto overscroll-contain px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:px-7">
          <div className="mb-5 flex items-start justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-red-700">
                New entry
              </p>
              <h2
                id="quick-log-title"
                className="mt-1 font-display text-2xl font-medium text-slate-900"
              >
                Add transaction
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close add transaction"
              className="rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-100"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1">
              {(["expense", "income", "transfer"] as TransactionType[]).map(
                (transactionType) => (
                  <button
                    key={transactionType}
                    type="button"
                    onClick={() => setType(transactionType)}
                    aria-pressed={type === transactionType}
                    className={`rounded-xl px-2 py-2.5 text-sm font-semibold transition-colors ${
                      type === transactionType
                        ? "bg-white text-red-700 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {typeLabel[transactionType]}
                  </button>
                ),
              )}
            </div>

            <label className="block rounded-2xl bg-[#fbefed] p-4">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                Amount
              </span>
              <MoneyInput
                value={amount}
                onChange={setAmount}
                placeholder="0"
                className="prominent-amount mt-1 w-full border-0 bg-transparent px-0 py-2 text-3xl font-semibold tracking-tight text-slate-900 outline-none placeholder:text-slate-400 focus:border-0 focus:ring-0"
              />
            </label>

            {type === "transfer" ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-semibold text-slate-600">
                  From account
                  <SelectField
                    value={fromAccountId}
                    onChange={(event) => setFromAccountId(event.target.value)}
                  >
                    <option value="">Select account</option>
                    {activeAccounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name}
                      </option>
                    ))}
                  </SelectField>
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-600">
                  To account
                  <SelectField
                    value={toAccountId}
                    onChange={(event) => setToAccountId(event.target.value)}
                  >
                    <option value="">Select account</option>
                    {activeAccounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name}
                      </option>
                    ))}
                  </SelectField>
                </label>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-semibold text-slate-600">
                  Account
                  <SelectField
                    value={type === "expense" ? fromAccountId : toAccountId}
                    onChange={(event) =>
                      type === "expense"
                        ? setFromAccountId(event.target.value)
                        : setToAccountId(event.target.value)
                    }
                  >
                    <option value="">Select account</option>
                    {activeAccounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name}
                      </option>
                    ))}
                  </SelectField>
                </label>
                <div className="relative min-w-0">
                  <label
                    htmlFor="quick-log-category"
                    className="block text-xs font-semibold text-slate-600"
                  >
                    Category
                  </label>
                  <input
                    id="quick-log-category"
                    ref={categoryInputRef}
                    type="text"
                    value={categoryInput}
                    onChange={(event) =>
                      handleCategoryInputChange(event.target.value)
                    }
                    onFocus={() => setShowCategorySuggestions(true)}
                    onBlur={() =>
                      setTimeout(() => setShowCategorySuggestions(false), 100)
                    }
                    placeholder="Type to search..."
                    className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800"
                  />
                  {showCategorySuggestions &&
                    categorySuggestions.length > 0 &&
                    categoryDropdownPosition &&
                    createPortal(
                      <ul
                        className="fixed z-[60] overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl"
                        style={categoryDropdownPosition}
                      >
                        {categorySuggestions.map((category) => (
                          <li key={category.id}>
                            <button
                              type="button"
                              onMouseDown={(event) => event.preventDefault()}
                              onClick={() => selectCategory(category)}
                              className="block w-full rounded-lg px-3 py-2.5 text-left text-sm hover:bg-slate-100"
                            >
                              {category.name}
                            </button>
                          </li>
                        ))}
                      </ul>,
                      document.body,
                    )}
                  {categoryError && (
                    <p className="text-xs text-red-700">{categoryError}</p>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-semibold text-slate-600">
                Date
                <input
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
                />
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-600">
                Note
                <input
                  type="text"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
                />
              </label>
            </div>

            {isDebtRelated && (
              <div className="grid grid-cols-1 gap-3 rounded-2xl bg-slate-100 p-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-semibold text-slate-600">
                  Owed by
                  <input
                    type="text"
                    value={counterpartyName}
                    onChange={(event) =>
                      setCounterpartyName(event.target.value)
                    }
                    placeholder="Who owes you this?"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
                  />
                </label>
                <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={expectRepayment}
                    onChange={(event) =>
                      setExpectRepayment(event.target.checked)
                    }
                  />
                  Expect repayment
                </label>
              </div>
            )}

            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="sticky bottom-0 -mx-5 bg-white/95 px-5 pt-3 pb-1 backdrop-blur sm:-mx-7 sm:px-7">
              <button
                type="submit"
                disabled={isSaving}
                className="w-full rounded-xl bg-red-600 px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save transaction"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
