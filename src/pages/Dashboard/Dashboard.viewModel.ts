import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useCategories } from "../../hooks/useCategories";
import { useMonthTransactions } from "../../hooks/useDashboard";
import {
  useAccountBalances,
  useBudgetDetails,
  useMonthlyBudgets,
} from "../../hooks/useMonthlyBudgets";
import { CATEGORY_COLORS, COLOR } from "../../lib/chartFormat";
import type {
  AccountBreakdowns,
  BudgetVsActualRow,
  Kpis,
  PaidForSummary,
  PieDatum,
} from "./Dashboard.types";

const TOP_CATEGORIES_COUNT = 10;

export function useDashboardViewModel() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: budgets, isLoading: budgetsLoading } = useMonthlyBudgets();
  const { data: categories } = useCategories();
  const [selectedMonthId, setSelectedMonthId] = useState<string | null>(null);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showPaidForSummary, setShowPaidForSummary] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["transactions"] }),
        queryClient.invalidateQueries({ queryKey: ["monthly_budgets"] }),
        queryClient.invalidateQueries({ queryKey: ["month_transactions"] }),
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!selectedMonthId && budgets && budgets.length > 0) {
      setSelectedMonthId(budgets[0].id);
    }
  }, [budgets, selectedMonthId]);

  const selectedBudget = budgets?.find((b) => b.id === selectedMonthId) ?? null;
  const { data: details } = useBudgetDetails(selectedBudget?.id ?? null);
  const { data: transactions } = useMonthTransactions(
    selectedBudget?.id ?? null,
  );
  const { data: accountBalances } = useAccountBalances(
    selectedBudget?.id ?? null,
  );

  const categoryNameById = useMemo(
    () => new Map((categories ?? []).map((c) => [c.id, c.name])),
    [categories],
  );

  // Categories like "Paid For" / "Debt Gather" are pass-through money (paid
  // on behalf of someone else, later reimbursed) — excluded from the
  // category-level charts (Budget vs Actual, Income/Expense breakdown) so
  // they don't skew spending-habit insight. They are NOT excluded from cash
  // totals (Total Income/spent, Left over) below — that money still really
  // left/entered an account, so those must always reflect true balance.
  const debtCategoryIds = useMemo(
    () => new Set((categories ?? []).filter((c) => c.is_debt_related).map((c) => c.id)),
    [categories],
  );
  const isPassThrough = (t: { category_id: string | null; expect_repayment: boolean }) =>
    !!t.category_id && debtCategoryIds.has(t.category_id) && t.expect_repayment;

  const paidForSummary: PaidForSummary = useMemo(() => {
    const ordinaryExpenseByAccount = new Map(
      (accountBalances ?? []).map((balance) => [balance.account.id, 0]),
    );
    let repaid = 0;
    let pending = 0;
    let ordinaryExpense = 0;

    for (const transaction of transactions ?? []) {
      if (transaction.type !== "expense") continue;

      if (isPassThrough(transaction)) {
        if (transaction.is_settled) {
          repaid += Number(transaction.amount);
        } else {
          pending += Number(transaction.amount);
        }
      } else {
        const amount = Number(transaction.amount);
        ordinaryExpense += amount;
        if (transaction.from_account_id) {
          ordinaryExpenseByAccount.set(
            transaction.from_account_id,
            (ordinaryExpenseByAccount.get(transaction.from_account_id) ?? 0) +
              amount,
          );
        }
      }
    }

    return {
      repaid,
      pending,
      ordinaryExpense,
      ordinaryExpenseByAccount: (accountBalances ?? []).map((balance) => ({
        name: balance.account.name,
        value: ordinaryExpenseByAccount.get(balance.account.id) ?? 0,
      })),
    };
  }, [accountBalances, transactions, debtCategoryIds]);

  const kpis: Kpis = useMemo(() => {
    const txns = transactions ?? [];
    const income = txns
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const expense = txns
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    // Budget performance should still ignore pass-through spending (matches
    // budgetVsActual below), so it isn't dragged down by money paid on
    // behalf of someone else.
    const budgetExpense = txns
      .filter((t) => t.type === "expense" && !isPassThrough(t))
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const budgeted = (details ?? []).reduce(
      (sum, d) => sum + Number(d.budget_amount),
      0,
    );
    const startBalance = selectedBudget
      ? Number(selectedBudget.start_balance)
      : 0;
    const leftOver = startBalance + income - expense;
    const leftToBudget = budgeted - budgetExpense;
    return { income, expense, budgeted, startBalance, leftOver, leftToBudget };
  }, [transactions, details, selectedBudget, debtCategoryIds]);

  const accountBreakdowns: AccountBreakdowns = useMemo(() => {
    const accounts = accountBalances ?? [];
    const txns = transactions ?? [];

    const startBalance = accounts.map((b) => ({
      name: b.account.name,
      value: Number(b.start_balance),
    }));

    const totalSpent = accounts.map((b) => {
      const spent = txns
        .filter((t) => t.type === "expense" && t.from_account_id === b.account.id)
        .reduce((sum, t) => sum + Number(t.amount), 0);
      return { name: b.account.name, value: spent };
    });

    const leftOver = accounts.map((b) => {
      const inflow = txns
        .filter(
          (t) =>
            (t.type === "income" && t.to_account_id === b.account.id) ||
            (t.type === "transfer" && t.to_account_id === b.account.id),
        )
        .reduce((sum, t) => sum + Number(t.amount), 0);
      const outflow = txns
        .filter(
          (t) =>
            (t.type === "expense" && t.from_account_id === b.account.id) ||
            (t.type === "transfer" && t.from_account_id === b.account.id),
        )
        .reduce((sum, t) => sum + Number(t.amount), 0);
      return { name: b.account.name, value: Number(b.start_balance) + inflow - outflow };
    });

    return { startBalance, totalSpent, leftOver };
  }, [accountBalances, transactions]);

  const budgetVsActual: BudgetVsActualRow[] = useMemo(() => {
    const actualByCategory = new Map<string, number>();
    (transactions ?? [])
      .filter((t) => t.type === "expense" && t.category_id && !isPassThrough(t))
      .forEach((t) => {
        actualByCategory.set(
          t.category_id!,
          (actualByCategory.get(t.category_id!) ?? 0) + Number(t.amount),
        );
      });

    return (details ?? [])
      .map((d) => ({
        name: d.category.name,
        Budget: Number(d.budget_amount),
        Actual: actualByCategory.get(d.category_id) ?? 0,
      }))
      .sort((a, b) => Math.max(b.Budget, b.Actual) - Math.max(a.Budget, a.Actual));
  }, [details, transactions, debtCategoryIds]);

  const visibleBudgetVsActual = showAllCategories
    ? budgetVsActual
    : budgetVsActual.slice(0, TOP_CATEGORIES_COUNT);
  const hiddenCategoryCount = budgetVsActual.length - visibleBudgetVsActual.length;

  const incomeBreakdown: PieDatum[] = useMemo(() => {
    const byCategory = new Map<string, number>();
    (transactions ?? [])
      .filter((t) => t.type === "income" && !isPassThrough(t))
      .forEach((t) => {
        const key = t.category_id ?? "uncategorized";
        byCategory.set(key, (byCategory.get(key) ?? 0) + Number(t.amount));
      });

    const sorted = Array.from(byCategory.entries())
      .map(([id, value]) => ({
        name:
          id === "uncategorized"
            ? "Uncategorized"
            : (categoryNameById.get(id) ?? "Unknown"),
        value,
      }))
      .sort((a, b) => b.value - a.value);

    const top = sorted
      .slice(0, 5)
      .map((d, i) => ({ ...d, color: CATEGORY_COLORS[i] }));
    const rest = sorted.slice(5).reduce((sum, d) => sum + d.value, 0);
    return rest > 0
      ? [...top, { name: "Other", value: rest, color: COLOR.muted }]
      : top;
  }, [transactions, categoryNameById, debtCategoryIds]);

  const expenseBreakdown: PieDatum[] = useMemo(() => {
    const byCategory = new Map<string, number>();
    (transactions ?? [])
      .filter((t) => t.type === "expense" && !isPassThrough(t))
      .forEach((t) => {
        const key = t.category_id ?? "uncategorized";
        byCategory.set(key, (byCategory.get(key) ?? 0) + Number(t.amount));
      });

    const sorted = Array.from(byCategory.entries())
      .map(([id, value]) => ({
        name:
          id === "uncategorized"
            ? "Uncategorized"
            : (categoryNameById.get(id) ?? "Unknown"),
        value,
      }))
      .sort((a, b) => b.value - a.value);

    const top = sorted
      .slice(0, 5)
      .map((d, i) => ({ ...d, color: CATEGORY_COLORS[i] }));
    const rest = sorted.slice(5).reduce((sum, d) => sum + d.value, 0);
    return rest > 0
      ? [...top, { name: "Other", value: rest, color: COLOR.muted }]
      : top;
  }, [transactions, categoryNameById, debtCategoryIds]);

  return {
    user,
    budgets: budgets ?? [],
    budgetsLoading,
    selectedMonthId,
    setSelectedMonthId,
    selectedBudget,
    refresh,
    refreshing,
    kpis,
    accountBreakdowns,
    budgetVsActual,
    visibleBudgetVsActual,
    hiddenCategoryCount,
    showAllCategories,
    setShowAllCategories,
    showPaidForSummary,
    setShowPaidForSummary,
    paidForSummary,
    incomeBreakdown,
    expenseBreakdown,
    topCategoriesCount: TOP_CATEGORIES_COUNT,
  };
}
