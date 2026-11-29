import { Banknote, Landmark, Pencil, Trash2, X, Check } from 'lucide-react'
import { SelectField } from '../../../components/SelectField'
import type { AccountType } from '../../../types/database'
import { useAccountsViewModel } from './Accounts.viewModel'

export function AccountsSettings() {
  const {
    accounts,
    isLoading,
    name,
    setName,
    type,
    setType,
    isCreating,
    handleCreate,
    editingId,
    editingName,
    setEditingName,
    startEdit,
    cancelEdit,
    saveEdit,
    toggleActive,
    handleDelete,
  } = useAccountsViewModel()

  return (
    <div className="space-y-7">
      <div className="border-b border-slate-200 pb-5">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-red-700">
          Where your money lives
        </p>
        <h1 className="page-title">Accounts</h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl bg-[#f5e9c9] p-4 sm:grid-cols-[minmax(0,1fr)_10rem_auto] sm:items-end sm:p-5"
      >
        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          Account name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Account name (e.g. TPBank, Cash)"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm"
        />
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          Account type
        <SelectField
          value={type}
          onChange={(e) => setType(e.target.value as AccountType)}
          wrapperClassName="w-full"
        >
          <option value="bank">Bank</option>
          <option value="cash">Cash</option>
        </SelectField>
        </label>
        <button
          type="submit"
          disabled={isCreating}
          className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
        >
          Add account
        </button>
      </form>

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : accounts.length === 0 ? (
        <p className="text-sm text-slate-500">No accounts yet.</p>
      ) : (
        <ul className="space-y-3">
          {accounts.map((account) => (
            <li
              key={account.id}
              className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 rounded-2xl bg-white p-3 shadow-sm sm:flex sm:flex-wrap sm:justify-between sm:gap-3 sm:p-5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-red-700">
                  {account.type === 'bank' ? <Landmark size={20} /> : <Banknote size={20} />}
                </span>
                <div className="min-w-0">
                {editingId === account.id ? (
                  <input
                    autoFocus
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    className="min-w-0 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                ) : (
                  <span className="block min-w-0 truncate text-sm font-semibold text-slate-900">
                    {account.name}
                  </span>
                )}
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="text-xs capitalize text-slate-500">
                    {account.type}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                    account.is_active
                      ? 'bg-green-100 text-green-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {account.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                </div>
              </div>

              <div className="col-span-2 flex items-center justify-end gap-1 border-t border-slate-100 pt-2 sm:col-span-1 sm:border-0 sm:pt-0">
                {editingId === account.id ? (
                  <>
                    <button
                      onClick={() => saveEdit(account)}
                      aria-label={`Save ${account.name}`}
                      className="rounded p-1.5 text-green-600 hover:bg-green-50"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      onClick={cancelEdit}
                      aria-label="Cancel editing account"
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                    >
                      <X size={16} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => toggleActive(account)}
                      className="rounded-full px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      {account.is_active ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      onClick={() => startEdit(account)}
                      aria-label={`Edit ${account.name}`}
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(account.id)}
                      aria-label={`Delete ${account.name}`}
                      className="rounded p-1.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
