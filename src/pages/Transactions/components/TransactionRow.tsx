import { useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { MoneyInput } from "../../../components/MoneyInput";
import { SelectField } from "../../../components/SelectField";
import { useAccounts } from "../../../hooks/useAccounts";
import { useCategories } from "../../../hooks/useCategories";
import {
  useDeleteTransaction,
  useUpdateTransaction,
} from "../../../hooks/useTransactions";
import type { TransactionRowProps } from "../Transactions.types";

const typeLabel: Record<string, string> = {
  expense: "Expense",
  income: "Income",
  transfer: "Transfer",
};

export function TransactionRow({ transaction }: TransactionRowProps) {
  const { data: accounts } = useAccounts();
  const { data: categories } = useCategories();
  const updateTransaction = useUpdateTransaction();
  const deleteTransaction = useDeleteTransaction();

  const [editing, setEditing] = useState(false);
  const [date, setDate] = useState(transaction.date);
  const [amount, setAmount] = useState(String(transaction.amount));
  const [description, setDescription] = useState(transaction.description ?? "");
  const [categoryId, setCategoryId] = useState(transaction.category_id ?? "");
  const [fromAccountId, setFromAccountId] = useState(
    transaction.from_account_id ?? "",
  );
  const [toAccountId, setToAccountId] = useState(
    transaction.to_account_id ?? "",
  );
  const [counterpartyName, setCounterpartyName] = useState(
    transaction.counterparty_name ?? "",
  );
  const [expectRepayment, setExpectRepayment] = useState(
    transaction.expect_repayment,
  );

  const activeAccounts = (accounts ?? []).filter((account) => account.is_active);
  const categoryOptions = (categories ?? []).filter(
    (category) =>
      category.type === (transaction.type === "income" ? "income" : "expense"),
  );
  const selectedCategory = (categories ?? []).find(
    (category) => category.id === categoryId,
  );
  const isDebtRelated =
    transaction.type === "expense" && !!selectedCategory?.is_debt_related;

  function startEdit() {
    setDate(transaction.date);
    setAmount(String(transaction.amount));
    setDescription(transaction.description ?? "");
    setCategoryId(transaction.category_id ?? "");
    setFromAccountId(transaction.from_account_id ?? "");
    setToAccountId(transaction.to_account_id ?? "");
    setCounterpartyName(transaction.counterparty_name ?? "");
    setExpectRepayment(transaction.expect_repayment);
    setEditing(true);
  }

  function handleSave() {
    const parsedAmount = Number(amount);
    if (!parsedAmount || parsedAmount <= 0) return;

    updateTransaction.mutate(
      {
        id: transaction.id,
        date,
        amount: parsedAmount,
        description,
        categoryId: transaction.type === "transfer" ? null : categoryId || null,
        fromAccountId:
          transaction.type === "income" ? null : fromAccountId || null,
        toAccountId:
          transaction.type === "expense" ? null : toAccountId || null,
        counterpartyName: isDebtRelated ? counterpartyName || null : null,
        expectRepayment: isDebtRelated ? expectRepayment : true,
      },
      { onSuccess: () => setEditing(false) },
    );
  }

  function handleDelete() {
    if (!window.confirm("Delete this transaction?")) return;
    deleteTransaction.mutate(transaction.id);
  }

  const accountLabel =
    transaction.type === "transfer"
      ? `${transaction.from_account?.name ?? "—"} → ${transaction.to_account?.name ?? "—"}`
      : ((transaction.type === "expense"
          ? transaction.from_account?.name
          : transaction.to_account?.name) ?? "—");

  const amountClass =
    transaction.type === "income"
      ? "text-green-700"
      : transaction.type === "expense"
        ? "text-red-700"
        : "text-slate-700";

  if (editing) {
    return (
      <>
        <tr className="md:hidden">
          <td colSpan={7} className="border-b border-slate-200 px-0 py-2">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-display text-lg font-medium text-slate-900">
                  Edit transaction
                </p>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  aria-label="Cancel editing"
                  className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs font-medium text-slate-600">
                  Date
                  <input
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>

                {transaction.type === "transfer" ? (
                  <>
                    <label className="space-y-1 text-xs font-medium text-slate-600">
                      From account
                      <SelectField
                        value={fromAccountId}
                        onChange={(event) =>
                          setFromAccountId(event.target.value)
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
                    <label className="space-y-1 text-xs font-medium text-slate-600">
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
                  </>
                ) : (
                  <>
                    <label className="space-y-1 text-xs font-medium text-slate-600">
                      Category
                      <SelectField
                        value={categoryId}
                        onChange={(event) => setCategoryId(event.target.value)}
                      >
                        <option value="">Select category</option>
                        {categoryOptions.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </SelectField>
                    </label>
                    <label className="space-y-1 text-xs font-medium text-slate-600">
                      Account
                      <SelectField
                        value={
                          transaction.type === "expense"
                            ? fromAccountId
                            : toAccountId
                        }
                        onChange={(event) =>
                          transaction.type === "expense"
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
                  </>
                )}

                <label className="space-y-1 text-xs font-medium text-slate-600">
                  Amount
                  <MoneyInput
                    value={amount}
                    onChange={setAmount}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-right text-base"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-slate-600">
                  Note
                  <input
                    type="text"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
                {isDebtRelated && (
                  <>
                    <label className="space-y-1 text-xs font-medium text-slate-600">
                      Owed by
                      <input
                        type="text"
                        value={counterpartyName}
                        onChange={(event) =>
                          setCounterpartyName(event.target.value)
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={expectRepayment}
                        onChange={(event) =>
                          setExpectRepayment(event.target.checked)
                        }
                      />
                      Expect repayment
                    </label>
                  </>
                )}
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  className="flex-1 rounded-full bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                >
                  Save changes
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  aria-label="Delete transaction"
                  className="rounded-full border border-red-200 px-4 py-2.5 text-red-700 hover:bg-red-50"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          </td>
        </tr>

        <tr className="hidden border-b border-slate-200 bg-slate-50 md:table-row">
          <td className="px-3 py-2">
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="w-36 rounded-xl border border-slate-300 px-2 py-2 text-sm"
            />
          </td>
          <td className="px-3 py-2 text-sm text-slate-500">
            {typeLabel[transaction.type]}
          </td>
          <td className="px-3 py-2">
            {transaction.type === "transfer" ? (
              <span className="text-sm text-slate-500">Transfer</span>
            ) : (
              <SelectField
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                wrapperClassName="w-36"
                className="text-sm"
              >
                <option value="">—</option>
                {categoryOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </SelectField>
            )}
          </td>
          <td className="px-3 py-2">
            {transaction.type === "transfer" ? (
              <div className="flex items-center gap-1">
                <SelectField
                  value={fromAccountId}
                  onChange={(event) => setFromAccountId(event.target.value)}
                  wrapperClassName="w-28"
                  className="text-sm"
                >
                  <option value="">—</option>
                  {activeAccounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </SelectField>
                <span className="text-slate-400">→</span>
                <SelectField
                  value={toAccountId}
                  onChange={(event) => setToAccountId(event.target.value)}
                  wrapperClassName="w-28"
                  className="text-sm"
                >
                  <option value="">—</option>
                  {activeAccounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </SelectField>
              </div>
            ) : (
              <SelectField
                value={
                  transaction.type === "expense" ? fromAccountId : toAccountId
                }
                onChange={(event) =>
                  transaction.type === "expense"
                    ? setFromAccountId(event.target.value)
                    : setToAccountId(event.target.value)
                }
                wrapperClassName="w-36"
                className="text-sm"
              >
                <option value="">—</option>
                {activeAccounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </SelectField>
            )}
          </td>
          <td className="px-3 py-2">
            <MoneyInput
              value={amount}
              onChange={setAmount}
              className="w-28 rounded-xl border border-slate-300 px-2 py-2 text-right text-sm"
            />
          </td>
          <td className="px-3 py-2">
            <input
              type="text"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="w-40 rounded-xl border border-slate-300 px-2 py-2 text-sm"
            />
          </td>
          <td className="px-3 py-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleSave}
                aria-label="Save transaction changes"
                className="rounded-full p-2 text-green-700 hover:bg-green-100"
              >
                <Check size={16} />
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                aria-label="Cancel editing"
                className="rounded-full p-2 text-slate-500 hover:bg-slate-200"
              >
                <X size={16} />
              </button>
              <button
                type="button"
                onClick={handleDelete}
                aria-label="Delete transaction"
                className="rounded-full p-2 text-red-700 hover:bg-red-100"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </td>
        </tr>

        {isDebtRelated && (
          <tr className="hidden border-b border-slate-200 bg-slate-50 md:table-row">
            <td colSpan={7} className="px-3 pb-3">
              <div className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-3">
                <input
                  type="text"
                  value={counterpartyName}
                  onChange={(event) =>
                    setCounterpartyName(event.target.value)
                  }
                  placeholder="Owed by"
                  className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <label className="flex shrink-0 items-center gap-1.5 text-sm text-slate-700">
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
            </td>
          </tr>
        )}
      </>
    );
  }

  const statusLabel = transaction.is_settled
    ? `Paid${transaction.counterparty_name ? ` — ${transaction.counterparty_name}` : ""}`
    : transaction.expect_repayment
      ? `Unpaid${transaction.counterparty_name ? ` — ${transaction.counterparty_name}` : ""}`
      : "No return";

  const statusClass = transaction.is_settled
    ? "bg-green-100 text-green-700"
    : transaction.expect_repayment
      ? "bg-red-100 text-red-700"
      : "bg-slate-200 text-slate-600";

  return (
    <>
      <tr className="md:hidden">
        <td colSpan={7} className="border-b border-slate-200 px-0 py-1">
          <button
            type="button"
            onClick={startEdit}
            aria-label={`Edit ${typeLabel[transaction.type]} transaction`}
            className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-4 text-left transition-colors hover:bg-white"
          >
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                    transaction.type === "income"
                      ? "bg-green-100 text-green-700"
                      : transaction.type === "expense"
                        ? "bg-red-100 text-red-700"
                        : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {typeLabel[transaction.type]}
                </span>
                <span className="truncate text-xs text-slate-500">
                  {transaction.date}
                </span>
              </span>
              <span className="mt-2 block truncate text-sm font-semibold text-slate-900">
                {transaction.category?.name ?? "Uncategorized"}
              </span>
              <span className="mt-1 block truncate text-xs text-slate-500">
                {accountLabel}
                {transaction.description ? ` · ${transaction.description}` : ""}
              </span>
              {transaction.category?.is_debt_related && (
                <span
                  className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusClass}`}
                >
                  {statusLabel}
                </span>
              )}
            </span>
            <span className={`shrink-0 text-base font-semibold ${amountClass}`}>
              {Number(transaction.amount).toLocaleString("en-US")}
            </span>
          </button>
        </td>
      </tr>

      <tr
        onClick={startEdit}
        className="hidden cursor-pointer border-b border-slate-200 transition-colors hover:bg-slate-50 md:table-row"
      >
        <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
          {transaction.date}
        </td>
        <td className={`whitespace-nowrap px-4 py-3 text-sm ${amountClass}`}>
          {typeLabel[transaction.type]}
        </td>
        <td className="max-w-40 truncate px-4 py-3 text-sm text-slate-800">
          {transaction.category?.name ?? "—"}
          {transaction.category?.is_debt_related && (
            <span
              className={`ml-2 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}
            >
              {statusLabel}
            </span>
          )}
        </td>
        <td className="max-w-48 truncate px-4 py-3 text-sm text-slate-600">
          {accountLabel}
        </td>
        <td className={`whitespace-nowrap px-4 py-3 text-right text-sm font-semibold ${amountClass}`}>
          {Number(transaction.amount).toLocaleString("en-US")}
        </td>
        <td className="max-w-56 truncate px-4 py-3 text-sm text-slate-600">
          {transaction.description ?? ""}
        </td>
        <td className="px-4 py-3 text-right text-slate-400">
          <Pencil size={15} className="ml-auto" />
        </td>
      </tr>
    </>
  );
}
