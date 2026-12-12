import { BUDGET_PILLARS, DEFAULT_BUDGET_CATEGORIES } from '@/config/constants';
import type {
  BudgetCategory,
  BudgetPillar,
  BudgetPillarSlug,
  CategorySummary,
  MonthlyPillarAllocation,
  PillarSummary,
} from '@/types/budget.types';

export const MONTH_FORMAT_ERROR = 'El mes debe tener formato YYYY-MM';

const PILLAR_SLUGS = ['necessary', 'investments', 'savings', 'leisure'] as const;

export function normalizeSelectedMonth(month?: string, timezone = 'America/Hermosillo'): string {
  if (month) {
    const match = /^(\d{4})-(\d{2})$/.exec(month);
    if (!match) throw new Error(MONTH_FORMAT_ERROR);

    const monthNumber = Number(match[2]);
    if (monthNumber < 1 || monthNumber > 12) throw new Error(MONTH_FORMAT_ERROR);
    return month;
  }

  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: 'numeric',
  });
  const parts = formatter.formatToParts(now);
  const year = Number(parts.find((part) => part.type === 'year')?.value || now.getFullYear());
  const monthNumber = Number(parts.find((part) => part.type === 'month')?.value || now.getMonth() + 1);

  return `${year}-${String(monthNumber).padStart(2, '0')}`;
}

export function getMonthDateRange(
  month?: string,
  timezone = 'America/Hermosillo',
): { start: string; end: string; month: string } {
  const selectedMonth = normalizeSelectedMonth(month, timezone);
  const [year, monthNumber] = selectedMonth.split('-').map(Number);
  const startDate = new Date(Date.UTC(year, monthNumber - 1, 1, 0, 0, 0, 0));
  const endDate = new Date(Date.UTC(year, monthNumber, 0, 23, 59, 59, 999));

  return {
    start: startDate.toISOString().slice(0, 10),
    end: endDate.toISOString().slice(0, 10),
    month: selectedMonth,
  };
}

export function getBudgetPillars(): BudgetPillar[] {
  return [...BUDGET_PILLARS] as BudgetPillar[];
}

export function getDefaultBudgetCategories(): BudgetCategory[] {
  const now = new Date(0).toISOString();

  return DEFAULT_BUDGET_CATEGORIES.map((category) => ({
    ...category,
    id: category.slug,
    user_id: null,
    is_default: true,
    created_at: now,
    updated_at: now,
  })) as BudgetCategory[];
}

export function getBudgetPillarBySlug(slug: BudgetPillarSlug): BudgetPillar | undefined {
  return getBudgetPillars().find((pillar) => pillar.slug === slug);
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function getAllocationPercentage(
  allocation: MonthlyPillarAllocation | null,
  pillar: BudgetPillarSlug,
): number | null {
  if (!allocation) return null;

  const key = `${pillar}_percentage` as keyof Pick<
    MonthlyPillarAllocation,
    'necessary_percentage' | 'investments_percentage' | 'savings_percentage' | 'leisure_percentage'
  >;

  return Number(allocation[key]);
}

function getCategoryStatus(spent: number, limit: number | null): 'ok' | 'warning' | 'exceeded' {
  if (!limit) return 'ok';
  if (spent >= limit) return 'exceeded';
  if (spent >= limit * 0.8) return 'warning';
  return 'ok';
}

function getPillarStatus(
  allocation: MonthlyPillarAllocation | null,
  totalIncome: number,
  actual: number,
  target: number | null,
): PillarSummary['status'] {
  if (!allocation) return 'no-allocation';
  if (totalIncome <= 0 || target === null) return 'no-income';
  if (actual >= target) return 'exceeded';
  if (actual >= target * 0.8) return 'warning';
  return 'ok';
}

export function buildCategoryAndPillarSummaries({
  expenses,
  limits,
  allocation,
  totalIncome,
}: {
  expenses: Array<{ amount: number; category: BudgetCategory }>;
  limits: Array<{ category: string; monthly_limit: number }>;
  allocation: MonthlyPillarAllocation | null;
  totalIncome: number;
}): {
  categories: CategorySummary[];
  pillars: PillarSummary[];
} {
  const spentByCategory = new Map<string, { category: BudgetCategory; spent: number }>();
  const limitByCategoryName = new Map(limits.map((limit) => [limit.category, Number(limit.monthly_limit)]));

  for (const expense of expenses) {
    const amount = Number(expense.amount);
    const current = spentByCategory.get(expense.category.id) ?? {
      category: expense.category,
      spent: 0,
    };
    current.spent += amount;
    spentByCategory.set(expense.category.id, current);
  }

  const categories: CategorySummary[] = Array.from(spentByCategory.values()).map(
    ({ category, spent }) => {
      const limit = limitByCategoryName.get(category.spanish_name) ?? null;
      const percentage = limit ? (spent / limit) * 100 : null;

      return {
        category_id: category.id,
        category: category.spanish_name,
        pillar: category.pillar,
        spanish_name: category.spanish_name,
        english_name: category.english_name,
        color: category.color,
        spent: roundMoney(spent),
        limit,
        percentage,
        status: getCategoryStatus(spent, limit),
        is_default: category.is_default,
      };
    },
  );

  const categoriesByPillar = new Map<BudgetPillarSlug, CategorySummary[]>();
  for (const category of categories) {
    categoriesByPillar.set(category.pillar, [...(categoriesByPillar.get(category.pillar) ?? []), category]);
  }

  const pillars: PillarSummary[] = PILLAR_SLUGS.map((pillarSlug) => {
    const pillar = getBudgetPillarBySlug(pillarSlug)!;
    const pillarCategories = categoriesByPillar.get(pillarSlug) ?? [];
    const actualAmount = roundMoney(
      pillarCategories.reduce((sum, category) => sum + category.spent, 0),
    );
    const percentage = getAllocationPercentage(allocation, pillarSlug);
    const targetAmount = allocation && totalIncome > 0 && percentage !== null
      ? roundMoney((totalIncome * percentage) / 100)
      : null;
    const remainingAmount = targetAmount === null ? null : roundMoney(targetAmount - actualAmount);
    const targetUsagePercentage = targetAmount && targetAmount > 0
      ? roundMoney((actualAmount / targetAmount) * 100)
      : null;

    return {
      pillar: pillarSlug,
      spanish_name: pillar.spanish_name,
      percentage,
      target_amount: targetAmount,
      actual_amount: actualAmount,
      remaining_amount: remainingAmount,
      target_usage_percentage: targetUsagePercentage,
      status: getPillarStatus(allocation, totalIncome, actualAmount, targetAmount),
      categories: pillarCategories,
    };
  });

  return { categories, pillars };
}
