import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { MoneyInput } from '../../../components/MoneyInput'
import {
  useRemoveBudgetDetail,
  useUpsertBudgetDetail,
} from '../../../hooks/useMonthlyBudgets'
import type { BudgetDetailRowProps } from '../Budget.types'

export function BudgetDetailRow({ detail, monthlyBudgetId }: BudgetDetailRowProps) {
  const upsertDetail = useUpsertBudgetDetail(monthlyBudgetId)
  const removeDetail = useRemoveBudgetDetail(monthlyBudgetId)
  const [value, setValue] = useState(String(detail.budget_amount))

  useEffect(() => {
    setValue(String(detail.budget_amount))
  }, [detail.budget_amount])

  function handleBlur() {
    const parsed = Number(value)
    if (Number.isNaN(parsed) || parsed === detail.budget_amount) return
    upsertDetail.mutate({ categoryId: detail.category.id, budgetAmount: parsed })
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(7rem,8rem)_2.75rem] items-center gap-2 border-b border-slate-200 py-2 last:border-0">
      <span className="min-w-0 break-words text-sm text-slate-800">
        {detail.category.name}
      </span>
      <MoneyInput
        value={value}
        onChange={setValue}
        onBlur={handleBlur}
        aria-label={`Monthly limit for ${detail.category.name}`}
        className="w-full min-w-0 rounded-lg border border-slate-300 px-2 py-2 text-right text-sm"
      />
      <button
        onClick={() => removeDetail.mutate(detail.id)}
        title="Remove this category from the month"
        aria-label={`Remove ${detail.category.name} from budget`}
        className="flex h-11 w-11 items-center justify-center rounded-full text-red-600 hover:bg-red-50"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )
}
