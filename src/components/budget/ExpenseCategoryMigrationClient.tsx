'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  DatabaseZap,
  Loader2,
  RotateCcw,
  Search,
} from 'lucide-react';
import api from '@/lib/axios';
import { BUDGET_PILLARS } from '@/config/constants';
import { formatCurrency } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/dates';
import type {
  BudgetCategory,
  ExpenseCategoryMigrationItem,
  ExpenseCategoryMigrationPreview,
  ExpenseCategoryMigrationResult,
} from '@/types/budget.types';

interface ExpenseCategoryMigrationClientProps {
  initialPreview: ExpenseCategoryMigrationPreview;
  selectedMonth?: string;
}

type ApiErrorLike = {
  response?: {
    data?: {
      error?: string | string[];
    };
  };
};

const PILLAR_LABELS = new Map(
  BUDGET_PILLARS.map((pillar) => [pillar.slug, pillar.spanish_name]),
);

function getErrorMessage(error: unknown): string {
  const apiError = (error as ApiErrorLike).response?.data?.error;

  if (Array.isArray(apiError)) return apiError.join(', ');
  if (apiError) return apiError;
  if (error instanceof Error) return error.message;

  return 'No se pudo guardar la migración. Intenta nuevamente.';
}

function getCategoryLabel(category: BudgetCategory | undefined): string {
  if (!category) return 'Sin seleccionar';

  const pillarLabel = PILLAR_LABELS.get(category.pillar) ?? category.pillar;
  return `${category.spanish_name} · ${pillarLabel}`;
}

function normalizeSearch(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export function ExpenseCategoryMigrationClient({
  initialPreview,
  selectedMonth,
}: ExpenseCategoryMigrationClientProps) {
  const router = useRouter();
  const [monthFilter, setMonthFilter] = useState(selectedMonth ?? '');
  const [expenses, setExpenses] = useState(initialPreview.expenses);
  const [selectedCategories, setSelectedCategories] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        initialPreview.expenses.map((expense) => [
          expense.id,
          expense.suggested_category_id ?? '',
        ]),
      ),
  );
  const [legacyCategoryFilter, setLegacyCategoryFilter] = useState('');
  const [search, setSearch] = useState('');
  const [bulkCategoryId, setBulkCategoryId] = useState('');
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setExpenses(initialPreview.expenses);
    setSelectedCategories(
      Object.fromEntries(
        initialPreview.expenses.map((expense) => [
          expense.id,
          expense.suggested_category_id ?? '',
        ]),
      ),
    );
    setLegacyCategoryFilter('');
    setSearch('');
    setBulkCategoryId('');
    setSuccessMessage(null);
    setErrorMessage(null);
  }, [initialPreview, selectedMonth]);

  const categoriesByPillar = useMemo(() => {
    return BUDGET_PILLARS.map((pillar) => ({
      pillar,
      categories: initialPreview.categories.filter(
        (category) => category.pillar === pillar.slug,
      ),
    })).filter((group) => group.categories.length > 0);
  }, [initialPreview.categories]);

  const categoryById = useMemo(() => {
    return new Map(
      initialPreview.categories.map((category) => [category.id, category]),
    );
  }, [initialPreview.categories]);

  const legacyCategories = useMemo(() => {
    return Array.from(
      new Set(expenses.map((expense) => expense.legacy_category)),
    ).sort((a, b) => a.localeCompare(b, 'es'));
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const normalizedSearch = normalizeSearch(search);

    return expenses.filter((expense) => {
      if (
        legacyCategoryFilter &&
        expense.legacy_category !== legacyCategoryFilter
      ) {
        return false;
      }

      if (!normalizedSearch) return true;

      return [
        expense.description,
        expense.notes ?? '',
        expense.legacy_category,
      ].some((value) => normalizeSearch(value).includes(normalizedSearch));
    });
  }, [expenses, legacyCategoryFilter, search]);

  const selectedMappings = useMemo(() => {
    return expenses
      .map((expense) => ({
        expense_id: expense.id,
        category_id: selectedCategories[expense.id] ?? '',
      }))
      .filter((mapping) => mapping.category_id);
  }, [expenses, selectedCategories]);

  const pendingTotal = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const suggestedCount = expenses.filter((expense) => expense.suggested_category_id).length;
  const selectedCount = selectedMappings.length;

  const applyMonthFilter = () => {
    if (monthFilter) {
      router.push(`/budget/expenses/category-migration?month=${monthFilter}`);
      return;
    }

    router.push('/budget/expenses/category-migration');
  };

  const showAllMonths = () => {
    setMonthFilter('');
    router.push('/budget/expenses/category-migration');
  };

  const updateSelection = (expenseId: string, categoryId: string) => {
    setSelectedCategories((current) => ({
      ...current,
      [expenseId]: categoryId,
    }));
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const resetSuggestions = () => {
    setSelectedCategories(
      Object.fromEntries(
        expenses.map((expense) => [
          expense.id,
          expense.suggested_category_id ?? '',
        ]),
      ),
    );
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const applyBulkCategoryToVisible = () => {
    if (!bulkCategoryId || filteredExpenses.length === 0) return;

    setSelectedCategories((current) => ({
      ...current,
      ...Object.fromEntries(
        filteredExpenses.map((expense) => [expense.id, bulkCategoryId]),
      ),
    }));
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const handleSave = async () => {
    if (selectedMappings.length === 0) return;

    setSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const response = await api.post<{ data: ExpenseCategoryMigrationResult }>(
        '/budget/expenses/category-migration',
        { mappings: selectedMappings },
      );
      const migratedExpenseIds = new Set(
        selectedMappings.map((mapping) => mapping.expense_id),
      );
      const expensesById = new Map(
        expenses.map((expense) => [expense.id, expense]),
      );
      const migratedInstallmentGroupIds = new Set(
        selectedMappings
          .map(
            (mapping) =>
              expensesById.get(mapping.expense_id)?.installment_group_id,
          )
          .filter((groupId): groupId is string => Boolean(groupId)),
      );
      const expenseIdsToRemove = new Set(
        expenses
          .filter(
            (expense) =>
              migratedExpenseIds.has(expense.id) ||
              Boolean(
                expense.installment_group_id &&
                  migratedInstallmentGroupIds.has(expense.installment_group_id),
              ),
          )
          .map((expense) => expense.id),
      );

      setExpenses((current) =>
        current.filter((expense) => !expenseIdsToRemove.has(expense.id)),
      );
      setSelectedCategories((current) => {
        const next = { ...current };
        for (const expenseId of expenseIdsToRemove) {
          delete next[expenseId];
        }
        return next;
      });
      setSuccessMessage(
        `Se actualizaron ${response.data.data.updated_count} gastos. Las cuotas relacionadas se migraron juntas.`,
      );
      router.refresh();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (expenses.length === 0) {
    return (
      <div className="rounded-2xl bg-base-200 p-12 text-center">
        <div className="mb-6 flex justify-center">
          <div className="rounded-3xl bg-success/10 p-6">
            <CheckCircle2 className="h-12 w-12 text-success" />
          </div>
        </div>
        <h2 className="font-(family-name:--font-headline) text-2xl font-bold text-base-content">
          No hay gastos pendientes de migrar
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-base-content/60">
          Todos tus gastos ya tienen una categoría global asignada. Puedes
          continuar usando el presupuesto con la nueva relación de categorías.
        </p>
        {successMessage && (
          <div className="mx-auto mt-6 max-w-xl rounded-2xl bg-success/10 p-4 text-sm font-medium text-success">
            {successMessage}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-base-200 p-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-base-content/40">
            Gastos pendientes
          </p>
          <p className="mt-3 font-(family-name:--font-headline) text-3xl font-bold text-base-content">
            {expenses.length}
          </p>
        </div>
        <div className="rounded-2xl bg-base-200 p-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-base-content/40">
            Monto por revisar
          </p>
          <p className="mt-3 font-(family-name:--font-headline) text-3xl font-bold text-base-content">
            {formatCurrency(pendingTotal, 0)}
          </p>
        </div>
        <div className="rounded-2xl bg-base-200 p-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-base-content/40">
            Sugerencias listas
          </p>
          <p className="mt-3 font-(family-name:--font-headline) text-3xl font-bold text-base-content">
            {suggestedCount}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-warning/20 bg-warning/10 p-4 text-sm text-base-content/70">
        <div className="flex gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
          <div className="space-y-1">
            <p className="font-bold text-base-content">
              Este cambio actualiza cada gasto seleccionado de forma permanente.
            </p>
            <p>
              Ahora puedes separar gastos que antes compartían la misma categoría
              anterior. Si eliges una compra en cuotas, se actualizarán todas las
              cuotas del mismo grupo. Para gastos sin cuotas, solo se modificarán
              gastos de tu cuenta con
              <span className="font-mono"> category_id </span>
              vacío.
            </p>
          </div>
        </div>
      </section>

      {(successMessage || errorMessage) && (
        <div
          className={`rounded-2xl p-4 text-sm font-medium ${
            errorMessage
              ? 'bg-error/10 text-error'
              : 'bg-success/10 text-success'
          }`}
        >
          {errorMessage ?? successMessage}
        </div>
      )}

      <section className="rounded-2xl bg-base-200 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-base-content/40">
              Filtrar por mes
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="month"
                value={monthFilter}
                onChange={(event) => setMonthFilter(event.target.value)}
                className="input input-bordered bg-base-100 text-sm"
                disabled={saving}
              />
              <button
                type="button"
                onClick={applyMonthFilter}
                className="rounded-full bg-accent/10 px-5 py-3 text-sm font-bold text-accent transition-colors hover:bg-accent/20 disabled:opacity-50"
                disabled={saving}
              >
                Aplicar mes
              </button>
              <button
                type="button"
                onClick={showAllMonths}
                className="rounded-full bg-base-300 px-5 py-3 text-sm font-bold text-base-content/70 transition-colors hover:text-base-content disabled:opacity-50"
                disabled={saving || (!selectedMonth && !monthFilter)}
              >
                Ver todos los meses
              </button>
            </div>
          </div>
          <p className="text-xs text-base-content/50">
            {selectedMonth
              ? `Mostrando gastos pendientes de ${selectedMonth}.`
              : 'Mostrando gastos pendientes de todos los meses.'}
          </p>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl bg-base-200 p-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_220px_1fr_auto]">
          <label className="relative block">
            <span className="sr-only">Buscar gasto</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/35" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por descripción, nota o categoría anterior"
              className="input input-bordered w-full bg-base-100 pl-10 text-sm"
              disabled={saving}
            />
          </label>

          <label>
            <span className="sr-only">Filtrar categoría anterior</span>
            <select
              value={legacyCategoryFilter}
              onChange={(event) => setLegacyCategoryFilter(event.target.value)}
              className="select select-bordered w-full bg-base-100 text-sm"
              disabled={saving}
            >
              <option value="">Todas las anteriores</option>
              {legacyCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Categoría para gastos visibles</span>
            <select
              value={bulkCategoryId}
              onChange={(event) => setBulkCategoryId(event.target.value)}
              className="select select-bordered w-full bg-base-100 text-sm"
              disabled={saving}
            >
              <option value="">Categoría para visibles</option>
              {categoriesByPillar.map(({ pillar, categories }) => (
                <optgroup key={pillar.slug} label={pillar.spanish_name}>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.spanish_name}
                      {category.is_default ? '' : ' · Personal'}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={applyBulkCategoryToVisible}
            className="rounded-full bg-base-300 px-5 py-3 text-sm font-bold text-base-content/70 transition-colors hover:text-base-content disabled:opacity-50"
            disabled={saving || !bulkCategoryId || filteredExpenses.length === 0}
          >
            Aplicar a visibles
          </button>
        </div>

        <p className="px-1 text-xs text-base-content/50">
          Mostrando {filteredExpenses.length} de {expenses.length} gastos
          pendientes.
        </p>
      </section>

      <section className="overflow-hidden rounded-2xl bg-base-200">
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr className="border-base-content/10 text-[10px] uppercase tracking-widest text-base-content/40">
                <th>Gasto</th>
                <th>Fecha</th>
                <th>Monto</th>
                <th>Categoría anterior</th>
                <th>Nueva categoría</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map((expense: ExpenseCategoryMigrationItem) => {
                const selectedCategoryId = selectedCategories[expense.id] ?? '';
                const hasSelection = Boolean(selectedCategoryId);
                const isSuggested =
                  hasSelection &&
                  selectedCategoryId === expense.suggested_category_id;

                return (
                  <tr key={expense.id} className="border-base-content/5 align-top">
                    <td>
                      <div className="max-w-xs space-y-1">
                        <p className="font-bold text-base-content">
                          {expense.description}
                        </p>
                        {expense.notes && (
                          <p className="text-xs leading-5 text-base-content/50">
                            {expense.notes}
                          </p>
                        )}
                        {expense.installment_group_id && (
                          <p className="text-xs font-medium text-info">
                            Compra en cuotas: se migrará todo el grupo.
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="text-sm text-base-content/60">
                      {formatDate(expense.spent_at, { includeYear: true })}
                    </td>
                    <td className="font-semibold">
                      {formatCurrency(expense.amount, 0)}
                    </td>
                    <td>
                      <div className="space-y-1">
                        <p className="font-bold text-base-content">
                          {expense.legacy_category}
                        </p>
                        {expense.suggested_category_id && (
                          <p className="text-xs text-base-content/50">
                            Sugerida:{' '}
                            {getCategoryLabel(
                              categoryById.get(expense.suggested_category_id),
                            )}
                          </p>
                        )}
                      </div>
                    </td>
                    <td>
                      <select
                        value={selectedCategoryId}
                        onChange={(event) =>
                          updateSelection(expense.id, event.target.value)
                        }
                        className="select select-bordered w-72 max-w-full bg-base-100 text-sm"
                        disabled={saving}
                      >
                        <option value="">Seleccionar categoría</option>
                        {categoriesByPillar.map(({ pillar, categories }) => (
                          <optgroup key={pillar.slug} label={pillar.spanish_name}>
                            {categories.map((category) => (
                              <option key={category.id} value={category.id}>
                                {category.spanish_name}
                                {category.is_default ? '' : ' · Personal'}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </td>
                    <td>
                      {hasSelection ? (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                            isSuggested
                              ? 'bg-success/10 text-success'
                              : 'bg-info/10 text-info'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {isSuggested ? 'Sugerida' : 'Manual'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/10 px-3 py-1 text-xs font-bold text-warning">
                          <CircleDashed className="h-3.5 w-3.5" />
                          Pendiente
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="sticky bottom-4 z-10 flex flex-col gap-3 rounded-2xl border border-base-content/10 bg-base-100/90 p-4 shadow-xl backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-base-content/60">
          {selectedCount} de {expenses.length} gastos seleccionados.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={resetSuggestions}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-base-200 px-5 py-3 text-sm font-bold text-base-content/70 transition-colors hover:bg-base-300 disabled:opacity-50"
            disabled={saving}
          >
            <RotateCcw className="h-4 w-4" />
            Restablecer sugerencias
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-accent-content transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={saving || selectedMappings.length === 0}
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <DatabaseZap className="h-4 w-4" />
            )}
            Guardar gastos seleccionados
          </button>
        </div>
      </div>
    </div>
  );
}
