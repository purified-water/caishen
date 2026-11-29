import { Pencil, Trash2, X, Check } from 'lucide-react'
import { useCategoriesViewModel } from './Categories.viewModel'

export function CategoriesSettings() {
  const {
    tab,
    setTab,
    filtered,
    isLoading,
    name,
    setName,
    isCreating,
    handleCreate,
    editingId,
    editingName,
    setEditingName,
    startEdit,
    cancelEdit,
    saveEdit,
    handleDelete,
    toggleDebtRelated,
  } = useCategoriesViewModel()

  return (
    <div className="space-y-7">
      <div className="border-b border-slate-200 pb-5">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-red-700">
          Organize your activity
        </p>
        <h1 className="page-title">Categories</h1>
      </div>

      <div className="inline-flex rounded-2xl bg-slate-100 p-1">
        <button
          onClick={() => setTab('expense')}
          aria-pressed={tab === 'expense'}
          className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
            tab === 'expense' ? 'bg-white text-red-700 shadow-sm' : 'text-slate-600'
          }`}
        >
          Expense
        </button>
        <button
          onClick={() => setTab('income')}
          aria-pressed={tab === 'income'}
          className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
            tab === 'income' ? 'bg-white text-red-700 shadow-sm' : 'text-slate-600'
          }`}
        >
          Income
        </button>
      </div>

      <form
        onSubmit={handleCreate}
        className="flex min-w-0 flex-col gap-3 rounded-2xl bg-[#f5e9c9] p-4 sm:flex-row sm:items-end sm:p-5"
      >
        <label className="min-w-0 flex-1 space-y-1.5 text-xs font-semibold text-slate-700">
          {tab === 'expense' ? 'New expense category' : 'New income category'}
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={`${tab === 'expense' ? 'Expense' : 'Income'} category name`}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm"
          />
        </label>
        <button
          type="submit"
          disabled={isCreating}
          className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
        >
          Add
        </button>
      </form>

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-slate-500">No categories yet.</p>
      ) : (
        <ul className="divide-y divide-slate-200 border-y border-slate-200">
          {filtered.map((category) => (
            <li
              key={category.id}
              className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2 sm:flex sm:gap-4"
            >
              <div className="min-w-0">
                {editingId === category.id ? (
                  <input
                    autoFocus
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    className="w-full min-w-0 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                ) : (
                  <span className="block min-w-0 break-words text-sm font-semibold text-slate-900">
                    {category.name}
                  </span>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1 sm:order-3">
                {editingId === category.id ? (
                  <>
                    <button
                      onClick={() => saveEdit(category)}
                      aria-label={`Save ${category.name}`}
                      className="rounded-full p-2 text-green-700 hover:bg-green-50"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      onClick={cancelEdit}
                      aria-label="Cancel editing category"
                      className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
                    >
                      <X size={16} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => startEdit(category)}
                      aria-label={`Edit ${category.name}`}
                      className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(category.id)}
                      aria-label={`Delete ${category.name}`}
                      className="rounded-full p-2 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
              {editingId !== category.id && (
                // Debt-related categories are excluded from dashboard totals
                // and tracked on the Debts screen.
                <label className="col-span-2 flex min-h-8 w-fit items-center gap-2 text-xs font-medium text-slate-600 sm:order-2 sm:ml-auto sm:col-span-1">
                  <input
                    type="checkbox"
                    checked={category.is_debt_related}
                    onChange={() => toggleDebtRelated(category)}
                  />
                  Debt-related
                </label>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
