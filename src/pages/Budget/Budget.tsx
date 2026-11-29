import { AccountBalanceRow } from './components/AccountBalanceRow'
import { AddCategoryToBudget } from './components/AddCategoryToBudget'
import { BudgetDetailRow } from './components/BudgetDetailRow'
import { SelectField } from '../../components/SelectField'
import { formatMonthLabel } from '../../lib/month'
import { useBudgetViewModel } from './Budget.viewModel'

export function Budget() {
  const {
    budgets,
    isLoading,
    selectedMonthId,
    setSelectedMonthId,
    selectedBudget,
    details,
    detailsLoading,
    accountBalances,
    balancesLoading,
    error,
    isCreatingBudget,
    isDeletingBudget,
    handleCreateMonth,
    handleDeleteMonth,
  } = useBudgetViewModel()

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-red-700">
            Plan ahead
          </p>
          <h1 className="page-title">Budget</h1>
        </div>
        <button
          onClick={handleCreateMonth}
          disabled={isCreatingBudget}
          className="w-full rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50 sm:w-auto"
        >
          + Create new month
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : budgets.length === 0 ? (
        <div className="app-surface p-6 sm:p-8">
          <h2 className="font-display text-2xl font-medium text-slate-900">
            Start with a monthly plan
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600">
            Create a month to set your starting balances and category budgets.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <SelectField
              value={selectedMonthId ?? ''}
              onChange={(e) => setSelectedMonthId(e.target.value)}
              wrapperClassName="w-full sm:w-56"
              className="rounded-full"
            >
              {budgets.map((b) => (
                <option key={b.id} value={b.id}>
                  {formatMonthLabel(b.month.slice(0, 7))}
                </option>
              ))}
            </SelectField>
            {selectedBudget && (
              <button
                onClick={handleDeleteMonth}
                disabled={isDeletingBudget}
                className="rounded-full border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Delete month
              </button>
            )}
          </div>

          {selectedBudget && (
            <div className="grid gap-6 xl:grid-cols-12">
              <section className="space-y-4 xl:col-span-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    Available cash
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-medium text-slate-900">
                    Start balances
                  </h2>
                </div>
                {balancesLoading ? (
                  <p className="text-sm text-slate-500">Loading accounts...</p>
                ) : accountBalances.length === 0 ? (
                  <p className="app-surface p-4 text-sm leading-6 text-slate-600">
                    No active accounts yet. Add one in Accounts settings.
                  </p>
                ) : (
                  <div className="rounded-2xl bg-white px-4 py-2 shadow-sm">
                    {accountBalances.map((b) => (
                      <AccountBalanceRow
                        key={b.id}
                        balance={b}
                        monthlyBudgetId={selectedBudget.id}
                      />
                    ))}
                    <div className="mt-2 flex items-center justify-between border-t border-slate-200 py-3">
                      <span className="text-sm font-semibold text-slate-700">Total start balance</span>
                      <span className="text-sm font-semibold text-slate-900">
                        {accountBalances
                          .reduce((sum, b) => sum + Number(b.start_balance), 0)
                          .toLocaleString('en-US')}
                      </span>
                    </div>
                  </div>
                )}

                <div className="rounded-2xl bg-[#f5e9c9] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-600">
                    Accounts in this plan
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                    {accountBalances.length}
                  </p>
                </div>
              </section>

              <section className="space-y-4 xl:col-span-8">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                      Spending limits
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-medium text-slate-900">
                      Category budgets
                    </h2>
                  </div>
                  <p className="text-sm text-slate-500">
                    {details.length} {details.length === 1 ? 'category' : 'categories'}
                  </p>
                </div>

                {detailsLoading ? (
                  <p className="text-sm text-slate-500">Loading categories...</p>
                ) : details.length === 0 ? (
                  <p className="app-surface p-4 text-sm leading-6 text-slate-600">
                    No expense categories to budget yet.
                  </p>
                ) : (
                  <div className="rounded-2xl bg-white px-3 shadow-sm sm:px-4">
                    <div className="hidden grid-cols-[minmax(0,1fr)_minmax(7rem,8rem)_2.75rem] items-center gap-2 border-b border-slate-200 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 md:grid">
                      <span>Category</span>
                      <span className="text-right">Monthly limit</span>
                      <span aria-hidden="true" />
                    </div>
                    <div>
                      {details.map((detail) => (
                          <BudgetDetailRow
                            key={detail.id}
                            detail={detail}
                            monthlyBudgetId={selectedBudget.id}
                          />
                      ))}
                    </div>
                  </div>
                )}

                <AddCategoryToBudget
                  monthlyBudgetId={selectedBudget.id}
                  excludeCategoryIds={details.map((d) => d.category.id)}
                />
              </section>
            </div>
          )}
        </>
      )}
    </div>
  )
}
