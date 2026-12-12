import { getBudgetSummary } from '@/lib/api/budget';
import type { BudgetSummary } from '@/types/budget.types';

export async function getLastMonthBudgetSummary(userId: string): Promise<BudgetSummary | null> {
  const today = new Date();
  const lastMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 1));
  const month = `${lastMonth.getUTCFullYear()}-${String(lastMonth.getUTCMonth() + 1).padStart(2, '0')}`;

  return getBudgetSummary(userId, month);
}
