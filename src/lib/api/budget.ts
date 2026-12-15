import { createSupabaseServerClient } from "../supabase/server";
import type {
  Income,
  Expense,
  BudgetLimit,
  BudgetSummary,
  DeleteExpenseResult,
  DeleteExpenseScope,
  ExpenseCategoryMigrationMapping,
  ExpenseCategoryMigrationPreview,
  ExpenseCategoryMigrationResult,
  PillarAllocation,
  BudgetCategory,
  IncomeSource,
} from "@/types/budget.types";
import type {
  CreateIncomeInput,
  CreateIncomeSourceInput,
  CreateExpenseInput,
  UpdateExpenseInput,
  UpdateIncomeInput,
  UpdateIncomeSourceInput,
  PillarAllocationInput,
} from "../validations/budget.schemas";
import { generateInstallmentExpenseDrafts } from "@/lib/utils/installments";
import {
  MONTH_FORMAT_ERROR,
  buildCategoryAndPillarSummaries,
  getBudgetPillars,
  getMonthDateRange,
} from "@/lib/utils/budgetPillars";

const EXPENSE_WITH_CATEGORY_SELECT = `
  id,
  user_id,
  description,
  amount,
  category_id,
  spent_at,
  notes,
  created_at,
  installment_group_id,
  installment_number,
  installment_total,
  installment_total_amount,
  installment_start_date,
  installment_end_date,
  category:budget_categories!expenses_category_id_fkey(
    id,
    user_id,
    slug,
    spanish_name,
    english_name,
    pillar,
    color,
    is_default,
    created_at,
    updated_at
  )
`;

type ExpenseRow = Omit<Expense, "category"> & {
  category: BudgetCategory | BudgetCategory[] | null;
};

type LegacyExpenseCategoryRow = {
  id: string;
  description: string;
  amount: number | string;
  spent_at: string;
  category: string | null;
  notes: string | null;
  installment_group_id: string | null;
};

type IncomeAmountRow = {
  amount: number | string;
  income_source_id: string | null;
};

type IncomeSourceRow = Omit<IncomeSource, "amount"> & {
  amount: number | string;
};

type IncomeRow = Omit<Income, "amount"> & {
  amount: number | string;
};

type ExpectedIncomeCalculation = {
  plannedIncome: number;
  extraIncome: number;
  expectedIncome: number;
  pendingIncome: number;
};

const LEGACY_CATEGORY_ALIAS_TO_SLUG: Record<string, string> = {
  vivienda: "housing",
  despensa: "groceries",
  alimentacion: "restaurants-dining",
  transporte: "transportation",
  servicios: "utilities",
  salud: "healthcare",
  educacion: "education",
  entretenimiento: "entertainment",
  ahorro: "savings-goals",
  otros: "miscellaneous",
};

function normalizeLegacyCategory(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function getSuggestedBudgetCategoryId(
  legacyCategory: string,
  categories: BudgetCategory[],
): string | null {
  const normalized = normalizeLegacyCategory(legacyCategory);
  const aliasSlug = LEGACY_CATEGORY_ALIAS_TO_SLUG[normalized];

  if (aliasSlug) {
    return (
      categories.find((category) => category.slug === aliasSlug)?.id ?? null
    );
  }

  const matchingCategory = categories.find((category) => {
    return [category.slug, category.spanish_name, category.english_name].some(
      (value) => normalizeLegacyCategory(value) === normalized,
    );
  });

  return matchingCategory?.id ?? null;
}

export function getMonthRange(
  month?: string,
  timezone = "America/Hermosillo",
): { start: string; end: string; month: string } {
  return getMonthDateRange(month || undefined, timezone);
}

function toDate(input: string | Date): Date {
  return input instanceof Date ? input : new Date(`${input}T00:00:00.000Z`);
}

function mapExpenseRow(row: ExpenseRow): Expense {
  const category = Array.isArray(row.category) ? row.category[0] : row.category;
  if (!category) throw new Error("Expense category not found");

  return {
    ...row,
    category,
  };
}

function calculateExpectedIncome({
  incomeSources,
  receivedIncomeRows,
}: {
  incomeSources: IncomeSource[];
  receivedIncomeRows: IncomeAmountRow[];
}): ExpectedIncomeCalculation {
  const receivedIncome = receivedIncomeRows.reduce(
    (sum, income) => sum + Number(income.amount),
    0,
  );

  const activeIncomeSources = incomeSources.filter((source) => source.is_active);
  const plannedIncome = activeIncomeSources.reduce(
    (sum, source) =>
      source.type === "steady" ? sum + Number(source.amount) : sum,
    0,
  );
  const plannedExtraIncome = activeIncomeSources.reduce(
    (sum, source) =>
      source.type !== "steady" ? sum + Number(source.amount) : sum,
    0,
  );
  const unplannedExtraIncome = receivedIncomeRows.reduce(
    (sum, income) =>
      income.income_source_id ? sum : sum + Number(income.amount),
    0,
  );
  const extraIncome = plannedExtraIncome + unplannedExtraIncome;
  const expectedIncome = plannedIncome + extraIncome;
  const pendingIncome = Math.max(expectedIncome - receivedIncome, 0);

  return {
    plannedIncome,
    extraIncome,
    expectedIncome,
    pendingIncome,
  };
}

export function isMonthFormatError(error: unknown): boolean {
  return error instanceof Error && error.message === MONTH_FORMAT_ERROR;
}

export async function getIncome(
  userId: string,
  month?: string,
): Promise<Income[]> {
  const supabase = await createSupabaseServerClient();
  const { start, end } = getMonthRange(month);

  const { data, error } = await supabase
    .from("income")
    .select("*")
    .eq("user_id", userId)
    .gte("received_at", start)
    .lte("received_at", end)
    .order("received_at", { ascending: false });

  if (error) throw error;
  return ((data || []) as IncomeRow[]).map(mapIncome);
}

export async function getIncomeById(
  userId: string,
  id: string,
): Promise<Income | null> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("income")
    .select("*")
    .eq("user_id", userId)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapIncome(data as IncomeRow) : null;
}

function mapIncomeSource(row: IncomeSourceRow): IncomeSource {
  return {
    ...row,
    amount: Number(row.amount),
  };
}

function mapIncome(row: IncomeRow): Income {
  return {
    ...row,
    amount: Number(row.amount),
    income_source_id: row.income_source_id ?? null,
  };
}

export async function getIncomeSources(userId: string): Promise<IncomeSource[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("income_sources")
    .select("*")
    .eq("user_id", userId)
    .order("is_active", { ascending: false })
    .order("source", { ascending: true });

  if (error) throw error;
  return ((data || []) as IncomeSourceRow[]).map(mapIncomeSource);
}

export async function getIncomeSourceById(
  userId: string,
  id: string,
): Promise<IncomeSource | null> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("income_sources")
    .select("*")
    .eq("user_id", userId)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapIncomeSource(data as IncomeSourceRow) : null;
}

export async function createIncomeSource(
  userId: string,
  input: CreateIncomeSourceInput,
): Promise<IncomeSource> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("income_sources")
    .insert({
      user_id: userId,
      source: input.source,
      type: input.type,
      amount: input.amount,
      frequency: input.frequency,
      is_active: input.is_active ?? true,
      notes: input.notes || null,
    })
    .select("*")
    .single();

  if (error) throw error;
  if (!data) throw new Error("Failed to create income source");
  return mapIncomeSource(data as IncomeSourceRow);
}

export async function updateIncomeSource(
  userId: string,
  id: string,
  input: UpdateIncomeSourceInput,
): Promise<IncomeSource> {
  const supabase = await createSupabaseServerClient();
  const updateData: Record<string, unknown> = { ...input };

  if (Object.prototype.hasOwnProperty.call(input, "notes")) {
    updateData.notes = input.notes || null;
  }

  const { data, error } = await supabase
    .from("income_sources")
    .update(updateData)
    .eq("user_id", userId)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  if (!data) throw new Error("Income source not found");
  return mapIncomeSource(data as IncomeSourceRow);
}

export async function deleteIncomeSource(userId: string, id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("income_sources")
    .delete()
    .eq("user_id", userId)
    .eq("id", id);

  if (error) throw error;
}

async function assertIncomeSourceBelongsToUser(
  userId: string,
  incomeSourceId: string | null | undefined,
): Promise<void> {
  if (!incomeSourceId) return;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("income_sources")
    .select("id")
    .eq("user_id", userId)
    .eq("id", incomeSourceId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Selecciona una fuente de ingreso válida");
}

export async function createIncome(
  userId: string,
  input: CreateIncomeInput,
): Promise<Income> {
  const supabase = await createSupabaseServerClient();
  await assertIncomeSourceBelongsToUser(userId, input.income_source_id);

  const { data, error } = await supabase
    .from("income")
    .insert({
      ...input,
      user_id: userId,
      income_source_id: input.income_source_id ?? null,
      received_at: input.received_at.toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Failed to create income");
  return mapIncome(data as IncomeRow);
}

export async function updateIncome(
  userId: string,
  id: string,
  input: UpdateIncomeInput,
): Promise<Income> {
  const supabase = await createSupabaseServerClient();
  const updateData: Record<string, unknown> = { ...input };

  if (Object.prototype.hasOwnProperty.call(input, "income_source_id")) {
    await assertIncomeSourceBelongsToUser(userId, input.income_source_id);
    updateData.income_source_id = input.income_source_id ?? null;
  }

  if (input.received_at) {
    updateData.received_at = input.received_at.toISOString();
  }

  const { data, error } = await supabase
    .from("income")
    .update(updateData)
    .eq("user_id", userId)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Income not found");
  return mapIncome(data as IncomeRow);
}

export async function deleteIncome(userId: string, id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("income")
    .delete()
    .eq("user_id", userId)
    .eq("id", id);

  if (error) throw error;
}

async function getAccessibleBudgetCategory(
  userId: string,
  categoryId: string,
): Promise<BudgetCategory> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("budget_categories")
    .select(
      "id, user_id, slug, spanish_name, english_name, pillar, color, is_default, created_at, updated_at",
    )
    .eq("id", categoryId)
    .or(`user_id.is.null,user_id.eq.${userId}`)
    .single();

  if (error) throw error;
  if (!data) throw new Error("Selecciona una categoría válida");
  return data as BudgetCategory;
}

export async function getExpenses(
  userId: string,
  month?: string,
): Promise<Expense[]> {
  const supabase = await createSupabaseServerClient();
  const { start, end } = getMonthRange(month);

  const { data, error } = await supabase
    .from("expenses")
    .select(EXPENSE_WITH_CATEGORY_SELECT)
    .eq("user_id", userId)
    .gte("spent_at", start)
    .lte("spent_at", end)
    .order("spent_at", { ascending: false });

  if (error) throw error;
  return ((data || []) as ExpenseRow[]).map(mapExpenseRow);
}

export async function getExpense(
  userId: string,
  id: string,
): Promise<Expense | null> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("expenses")
    .select(EXPENSE_WITH_CATEGORY_SELECT)
    .eq("user_id", userId)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return mapExpenseRow(data as ExpenseRow);
}

export async function createExpense(
  userId: string,
  input: CreateExpenseInput,
): Promise<Expense | Expense[]> {
  const supabase = await createSupabaseServerClient();
  const installmentCount = input.is_installment
    ? input.installment_count
    : null;
  const category = await getAccessibleBudgetCategory(userId, input.category_id);

  if (installmentCount && installmentCount >= 2) {
    const groupId = crypto.randomUUID();
    const rows = generateInstallmentExpenseDrafts({
      userId,
      groupId,
      description: input.description,
      amount: input.amount,
      categoryId: category.id,
      spentAt: toDate(input.spent_at),
      notes: input.notes,
      installmentCount,
    });

    const { data, error } = await supabase
      .from("expenses")
      .insert(rows)
      .select(EXPENSE_WITH_CATEGORY_SELECT)
      .order("installment_number", { ascending: true });

    if (error) throw error;
    if (!data) throw new Error("Failed to create installment expense");
    return ((data || []) as ExpenseRow[]).map(mapExpenseRow);
  }

  const { data, error } = await supabase
    .from("expenses")
    .insert({
      user_id: userId,
      description: input.description,
      amount: input.amount,
      category_id: category.id,
      spent_at: toDate(input.spent_at).toISOString().slice(0, 10),
      notes: input.notes || null,
      installment_group_id: null,
      installment_number: null,
      installment_total: null,
      installment_total_amount: null,
      installment_start_date: null,
      installment_end_date: null,
    })
    .select(EXPENSE_WITH_CATEGORY_SELECT)
    .single();

  if (error) throw error;
  if (!data) throw new Error("Failed to create expense");
  return mapExpenseRow(data as ExpenseRow);
}

export async function updateExpense(
  userId: string,
  id: string,
  input: UpdateExpenseInput,
): Promise<Expense> {
  const supabase = await createSupabaseServerClient();
  const updateData: Record<string, unknown> = { ...input };
  delete updateData.is_installment;
  delete updateData.installment_count;

  if (input.category_id) {
    const category = await getAccessibleBudgetCategory(
      userId,
      input.category_id,
    );
    updateData.category_id = category.id;
  } else {
    delete updateData.category_id;
  }

  if (input.spent_at) {
    updateData.spent_at = toDate(input.spent_at).toISOString().slice(0, 10);
  }

  if (Object.prototype.hasOwnProperty.call(input, "notes")) {
    updateData.notes = input.notes || null;
  }

  const { data: target, error: targetError } = await supabase
    .from("expenses")
    .select("id, installment_group_id, installment_total")
    .eq("user_id", userId)
    .eq("id", id)
    .single();

  if (targetError) throw targetError;
  if (!target) throw new Error("Expense not found");

  if (target.installment_group_id) {
    const seriesUpdateData: Record<string, unknown> = { ...updateData };
    delete seriesUpdateData.spent_at;
    delete seriesUpdateData.installment_group_id;
    delete seriesUpdateData.installment_number;
    delete seriesUpdateData.installment_total;
    delete seriesUpdateData.installment_start_date;
    delete seriesUpdateData.installment_end_date;

    if (input.amount && target.installment_total) {
      seriesUpdateData.installment_total_amount =
        Math.round(
          Number(input.amount) * Number(target.installment_total) * 100,
        ) / 100;
    }

    if (Object.keys(seriesUpdateData).length > 0) {
      const { error } = await supabase
        .from("expenses")
        .update(seriesUpdateData)
        .eq("user_id", userId)
        .eq("installment_group_id", target.installment_group_id);

      if (error) throw error;
    }

    if (input.spent_at) {
      const { error } = await supabase
        .from("expenses")
        .update({ spent_at: updateData.spent_at })
        .eq("user_id", userId)
        .eq("id", id);

      if (error) throw error;
    }

    const { data, error } = await supabase
      .from("expenses")
      .select(EXPENSE_WITH_CATEGORY_SELECT)
      .eq("user_id", userId)
      .eq("id", id)
      .single();

    if (error) throw error;
    if (!data) throw new Error("Expense not found");
    return mapExpenseRow(data as ExpenseRow);
  }

  const { data, error } = await supabase
    .from("expenses")
    .update(updateData)
    .eq("user_id", userId)
    .eq("id", id)
    .select(EXPENSE_WITH_CATEGORY_SELECT)
    .single();

  if (error) throw error;
  if (!data) throw new Error("Expense not found");
  return mapExpenseRow(data as ExpenseRow);
}

export async function deleteExpense(
  userId: string,
  id: string,
  scope: DeleteExpenseScope = "single",
): Promise<DeleteExpenseResult> {
  const supabase = await createSupabaseServerClient();

  if (scope === "series") {
    const { data: target, error: targetError } = await supabase
      .from("expenses")
      .select("installment_group_id")
      .eq("user_id", userId)
      .eq("id", id)
      .single();

    if (targetError) throw targetError;
    if (!target?.installment_group_id) {
      throw new Error("Expense installment series not found");
    }

    const { data, error } = await supabase
      .from("expenses")
      .delete()
      .eq("user_id", userId)
      .eq("installment_group_id", target.installment_group_id)
      .select("id");

    if (error) throw error;
    return { success: true, deleted_count: data?.length ?? 0, scope };
  }

  const { data, error } = await supabase
    .from("expenses")
    .delete()
    .eq("user_id", userId)
    .eq("id", id)
    .select("id");

  if (error) throw error;
  return { success: true, deleted_count: data?.length ?? 0, scope };
}

export async function getBudgetLimits(userId: string): Promise<BudgetLimit[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("budget_limits")
    .select("*")
    .eq("user_id", userId);

  if (error) throw error;
  return data || [];
}

export async function setBudgetLimit(
  userId: string,
  category: string,
  limit: number,
): Promise<BudgetLimit> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("budget_limits")
    .upsert({ user_id: userId, category, monthly_limit: limit })
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Failed to set budget limit");
  return data;
}

export async function getPillarAllocation(
  userId: string,
): Promise<PillarAllocation | null> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("budget_pillar_allocations")
    .select(
      "id, necessary_percentage, investments_percentage, savings_percentage, leisure_percentage, created_at, updated_at",
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  return data as PillarAllocation | null;
}

export async function upsertPillarAllocation(
  userId: string,
  input: PillarAllocationInput,
): Promise<PillarAllocation> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("budget_pillar_allocations")
    .upsert(
      {
        user_id: userId,
        necessary_percentage: input.necessary_percentage,
        investments_percentage: input.investments_percentage,
        savings_percentage: input.savings_percentage,
        leisure_percentage: input.leisure_percentage,
      },
      { onConflict: "user_id" },
    )
    .select(
      "id, necessary_percentage, investments_percentage, savings_percentage, leisure_percentage, created_at, updated_at",
    )
    .single();

  if (error) throw error;
  if (!data) throw new Error("Failed to save pillar allocation");
  return data as PillarAllocation;
}

export async function getBudgetCategoryCatalog(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("budget_categories")
    .select(
      "id, user_id, slug, spanish_name, english_name, pillar, color, is_default, created_at, updated_at",
    )
    .or(`user_id.is.null,user_id.eq.${userId}`)
    .order("is_default", { ascending: false })
    .order("pillar", { ascending: true })
    .order("spanish_name", { ascending: true });

  if (error) throw error;

  return {
    pillars: getBudgetPillars(),
    categories: (data || []) as BudgetCategory[],
  };
}

export async function getExpenseCategoryMigrationPreview(
  userId: string,
  month?: string,
): Promise<ExpenseCategoryMigrationPreview> {
  const supabase = await createSupabaseServerClient();
  const monthRange = month ? getMonthRange(month) : null;

  let expensesQuery = supabase
    .from("expenses")
    .select(
      "id, description, amount, spent_at, category, notes, installment_group_id",
    )
    .eq("user_id", userId)
    .is("category_id", null)
    .not("category", "is", null)
    .order("spent_at", { ascending: false })
    .order("created_at", { ascending: false });

  if (monthRange) {
    expensesQuery = expensesQuery
      .gte("spent_at", monthRange.start)
      .lte("spent_at", monthRange.end);
  }

  const [categoriesResult, expensesResult] = await Promise.all([
    supabase
      .from("budget_categories")
      .select(
        "id, user_id, slug, spanish_name, english_name, pillar, color, is_default, created_at, updated_at",
      )
      .or(`user_id.is.null,user_id.eq.${userId}`)
      .order("is_default", { ascending: false })
      .order("pillar", { ascending: true })
      .order("spanish_name", { ascending: true }),
    expensesQuery,
  ]);

  if (categoriesResult.error) throw categoriesResult.error;
  if (expensesResult.error) throw expensesResult.error;

  const categories = (categoriesResult.data || []) as BudgetCategory[];
  const expenses = ((expensesResult.data || []) as LegacyExpenseCategoryRow[])
    .map((expense) => {
      const legacyCategory = expense.category?.trim();
      if (!legacyCategory) return null;

      return {
        id: expense.id,
        description: expense.description,
        amount: Number(expense.amount),
        spent_at: expense.spent_at,
        legacy_category: legacyCategory,
        notes: expense.notes,
        installment_group_id: expense.installment_group_id,
        suggested_category_id: getSuggestedBudgetCategoryId(
          legacyCategory,
          categories,
        ),
      };
    })
    .filter((expense) => expense !== null);

  return { expenses, categories };
}

export async function applyExpenseCategoryMigration(
  userId: string,
  mappings: ExpenseCategoryMigrationMapping[],
): Promise<ExpenseCategoryMigrationResult> {
  const supabase = await createSupabaseServerClient();
  const mappingsByExpenseId = new Map<string, string>();

  for (const mapping of mappings) {
    if (mapping.expense_id) {
      mappingsByExpenseId.set(mapping.expense_id, mapping.category_id);
    }
  }

  const normalizedMappings = Array.from(mappingsByExpenseId.entries()).map(
    ([expense_id, category_id]) => ({ expense_id, category_id }),
  );

  if (normalizedMappings.length === 0) {
    return { updated_count: 0, mappings_applied: 0 };
  }

  const categoryIds = Array.from(
    new Set(normalizedMappings.map((mapping) => mapping.category_id)),
  );
  const { data: accessibleCategories, error: categoryError } = await supabase
    .from("budget_categories")
    .select("id")
    .in("id", categoryIds)
    .or(`user_id.is.null,user_id.eq.${userId}`);

  if (categoryError) throw categoryError;

  const accessibleCategoryIds = new Set(
    (accessibleCategories || []).map((category) => category.id),
  );

  if (accessibleCategoryIds.size !== categoryIds.length) {
    throw new Error("Selecciona categorías válidas para continuar");
  }

  const expenseIds = normalizedMappings.map((mapping) => mapping.expense_id);
  const { data: targetExpenses, error: targetError } = await supabase
    .from("expenses")
    .select("id, installment_group_id")
    .eq("user_id", userId)
    .in("id", expenseIds);

  if (targetError) throw targetError;

  const targetByExpenseId = new Map(
    (targetExpenses || []).map((expense) => [expense.id, expense]),
  );
  const scopedMappings = new Map<
    string,
    {
      category_id: string;
      expense_id?: string;
      installment_group_id?: string;
    }
  >();

  for (const mapping of normalizedMappings) {
    const target = targetByExpenseId.get(mapping.expense_id);
    if (!target) continue;

    const scopeKey = target.installment_group_id
      ? `installment:${target.installment_group_id}`
      : `expense:${mapping.expense_id}`;
    const existing = scopedMappings.get(scopeKey);

    if (existing && existing.category_id !== mapping.category_id) {
      throw new Error(
        "Una misma compra en cuotas no puede migrarse a categorías distintas",
      );
    }

    scopedMappings.set(scopeKey, {
      category_id: mapping.category_id,
      expense_id: target.installment_group_id ? undefined : mapping.expense_id,
      installment_group_id: target.installment_group_id ?? undefined,
    });
  }

  const results = await Promise.all(
    Array.from(scopedMappings.values()).map((mapping) => {
      const query = supabase
        .from("expenses")
        .update({ category_id: mapping.category_id })
        .eq("user_id", userId);

      if (mapping.installment_group_id) {
        return query
          .eq("installment_group_id", mapping.installment_group_id)
          .select("id");
      }

      return query
        .is("category_id", null)
        .eq("id", mapping.expense_id)
        .select("id");
    }),
  );

  let updatedCount = 0;

  for (const result of results) {
    if (result.error) throw result.error;
    updatedCount += result.data?.length ?? 0;
  }

  return {
    updated_count: updatedCount,
    mappings_applied: normalizedMappings.length,
  };
}

export async function getBudgetSummary(
  userId: string,
  month?: string,
): Promise<BudgetSummary> {
  const supabase = await createSupabaseServerClient();
  const { start, end, month: selectedMonth } = getMonthRange(month);

  const [income, incomeSources, expenses, limits, allocation] = await Promise.all([
    supabase
      .from("income")
      .select("amount, income_source_id")
      .eq("user_id", userId)
      .gte("received_at", start)
      .lte("received_at", end),
    supabase
      .from("income_sources")
      .select("*")
      .eq("user_id", userId)
      .eq("is_active", true),
    supabase
      .from("expenses")
      .select(
        `amount, category_id, category:budget_categories!expenses_category_id_fkey(id, user_id, slug, spanish_name, english_name, pillar, color, is_default, created_at, updated_at)`,
      )
      .eq("user_id", userId)
      .gte("spent_at", start)
      .lte("spent_at", end),
    supabase.from("budget_limits").select("*").eq("user_id", userId),
    supabase
      .from("budget_pillar_allocations")
      .select(
        "id, necessary_percentage, investments_percentage, savings_percentage, leisure_percentage, created_at, updated_at",
      )
      .eq("user_id", userId)
      .maybeSingle(),
  ]);

  if (income.error) throw income.error;
  if (incomeSources.error) throw incomeSources.error;
  if (expenses.error) throw expenses.error;
  if (limits.error) throw limits.error;
  if (allocation.error) throw allocation.error;

  const receivedIncomeRows = (income.data || []) as IncomeAmountRow[];
  const totalIncome = receivedIncomeRows.reduce(
    (sum: number, i) => sum + Number(i.amount),
    0,
  );
  const totalExpenses = (expenses.data || []).reduce(
    (sum: number, e: { amount: number }) => sum + Number(e.amount),
    0,
  );
  const balance = totalIncome - totalExpenses;
  const expectedIncomeCalculation = calculateExpectedIncome({
    incomeSources: ((incomeSources.data || []) as IncomeSourceRow[]).map(
      mapIncomeSource,
    ),
    receivedIncomeRows,
  });
  const plannedIncome = expectedIncomeCalculation.plannedIncome;
  const extraIncome = expectedIncomeCalculation.extraIncome;
  const expectedIncome = expectedIncomeCalculation.expectedIncome;
  const pendingIncome = expectedIncomeCalculation.pendingIncome;
  const availableNow = balance;
  const projectedBalance = expectedIncome - totalExpenses;
  const savedAllocation = allocation.data as PillarAllocation | null;
  const { categories, pillars } = buildCategoryAndPillarSummaries({
    expenses: (
      (expenses.data || []) as Array<{
        amount: number;
        category_id: string;
        category: BudgetCategory | BudgetCategory[] | null;
      }>
    ).map((expense) => {
      const category = Array.isArray(expense.category)
        ? expense.category[0]
        : expense.category;
      if (!category) {
        throw new Error(
          `Expense category not found for category_id ${expense.category_id}`,
        );
      }

      return {
        amount: Number(expense.amount),
        category,
      };
    }),
    limits: (limits.data || []).map((limit) => ({
      category: limit.category,
      monthly_limit: Number(limit.monthly_limit),
    })),
    allocation: savedAllocation,
    totalIncome: plannedIncome,
  });

  return {
    month: selectedMonth,
    total_income: totalIncome,
    planned_income: plannedIncome,
    extra_income: extraIncome,
    expected_income: expectedIncome,
    received_income: totalIncome,
    pending_income: pendingIncome,
    total_expenses: totalExpenses,
    balance,
    available_now: availableNow,
    projected_balance: projectedBalance,
    income_planning: {
      planned_income: plannedIncome,
      extra_income: extraIncome,
      expected_income: expectedIncome,
      received_income: totalIncome,
      pending_income: pendingIncome,
      available_now: availableNow,
      projected_balance: projectedBalance,
    },
    allocation: savedAllocation,
    pillars,
    categories,
  };
}
