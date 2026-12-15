export type BudgetPillarSlug = 'necessary' | 'investments' | 'savings' | 'leisure';

export type BudgetPillar = {
  slug: BudgetPillarSlug;
  spanish_name: string;
  english_name: string;
  description?: string;
  color: string;
};

export type BudgetCategory = {
  id: string;
  user_id: string | null;
  slug: string;
  spanish_name: string;
  english_name: string;
  pillar: BudgetPillarSlug;
  color: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

export type BudgetCategoriesResponse = {
  pillars: BudgetPillar[];
  categories: BudgetCategory[];
};

export type ExpenseCategoryMigrationItem = {
  id: string;
  description: string;
  amount: number;
  spent_at: string;
  legacy_category: string;
  notes: string | null;
  installment_group_id: string | null;
  suggested_category_id: string | null;
};

export type ExpenseCategoryMigrationPreview = {
  expenses: ExpenseCategoryMigrationItem[];
  categories: BudgetCategory[];
};

export type ExpenseCategoryMigrationMapping = {
  expense_id: string;
  category_id: string;
};

export type ExpenseCategoryMigrationResult = {
  updated_count: number;
  mappings_applied: number;
};

export type PillarAllocation = {
  id: string;
  user_id?: string;
  necessary_percentage: number;
  investments_percentage: number;
  savings_percentage: number;
  leisure_percentage: number;
  created_at: string;
  updated_at: string;
};

export type PillarAllocationInput = {
  necessary_percentage: number;
  investments_percentage: number;
  savings_percentage: number;
  leisure_percentage: number;
};

export type Income = {
  id: string;
  user_id: string;
  income_source_id: string | null;
  source: string;
  type: 'steady' | 'variable' | 'other';
  amount: number;
  received_at: string;
  notes?: string | null;
  created_at: string;
};

export type IncomeSourceFrequency =
  | 'weekly'
  | 'fortnightly'
  | 'twice_monthly'
  | 'monthly'
  | 'custom';

export type IncomeSource = {
  id: string;
  user_id: string;
  source: string;
  type: 'steady' | 'variable' | 'other';
  amount: number;
  frequency: IncomeSourceFrequency;
  is_active: boolean;
  notes?: string | null;
  created_at: string;
  updated_at: string;
};

export type IncomePlanningSummary = {
  planned_income: number;
  extra_income: number;
  expected_income: number;
  received_income: number;
  pending_income: number;
  available_now: number;
  projected_balance: number;
};

export type Expense = {
  id: string;
  user_id: string;
  description: string;
  amount: number;
  category_id: string;
  category: BudgetCategory;
  spent_at: string;
  notes?: string | null;
  created_at: string;
  installment_group_id: string | null;
  installment_number: number | null;
  installment_total: number | null;
  installment_total_amount: number | null;
  installment_start_date: string | null;
  installment_end_date: string | null;
};

export type SingleExpenseInput = {
  description: string;
  amount: number;
  category_id: string;
  spent_at: string | Date;
  notes?: string | null;
  is_installment?: false | null;
  installment_count?: 1 | null;
};

export type InstallmentExpenseInput = {
  description: string;
  amount: number;
  category_id: string;
  spent_at: string | Date;
  notes?: string | null;
  is_installment: true;
  installment_count: number;
};

export type CreateExpensePayload = SingleExpenseInput | InstallmentExpenseInput;

export type CreateExpenseResponse = Expense | Expense[];

export type DeleteExpenseScope = 'single' | 'series';

export type DeleteExpenseResult = {
  success: boolean;
  deleted_count: number;
  scope: DeleteExpenseScope;
};

export type BudgetLimit = {
  id: string;
  user_id: string;
  category: string;
  monthly_limit: number;
  created_at: string;
};

export type CategorySummary = {
  category_id: string;
  category: string;
  pillar: BudgetPillarSlug;
  spanish_name: string;
  english_name: string;
  color: string;
  spent: number;
  limit: number | null;
  percentage: number | null;
  status: 'ok' | 'warning' | 'exceeded';
  is_default: boolean;
};

export type PillarSummary = {
  pillar: BudgetPillarSlug;
  spanish_name: string;
  percentage: number | null;
  target_amount: number | null;
  actual_amount: number;
  remaining_amount: number | null;
  target_usage_percentage: number | null;
  status: 'no-allocation' | 'no-income' | 'ok' | 'warning' | 'exceeded';
  categories: CategorySummary[];
};

export type BudgetSummary = {
  month: string;
  total_income: number;
  planned_income: number;
  extra_income: number;
  expected_income: number;
  received_income: number;
  pending_income: number;
  total_expenses: number;
  balance: number;
  available_now: number;
  projected_balance: number;
  income_planning: IncomePlanningSummary;
  allocation: PillarAllocation | null;
  pillars: PillarSummary[];
  categories: CategorySummary[];
};
