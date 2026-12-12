'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { updateExpenseSchema } from '@/lib/validations/budget.schemas';
import { useBudget } from '@/hooks/useBudget';
import { useBudgetCategories } from '@/hooks/useBudgetCategories';
import { DEFAULT_CURRENCY } from '@/config/constants';
import type { Expense } from '@/types/budget.types';
import { formatCurrency } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/dates';
import { getInstallmentSeriesDetails } from '@/lib/utils/installments';
import {
  FileText,
  Calendar,
  DollarSign,
  Tag,
  StickyNote,
  AlertCircle,
  ArrowLeft,
  Loader2,
  Pencil,
} from 'lucide-react';

interface EditExpenseFormProps {
  expense: Expense;
}

export function EditExpenseForm({ expense }: EditExpenseFormProps) {
  const router = useRouter();
  const { updateExpense } = useBudget();
  const { pillars, categories, loading: categoriesLoading } = useBudgetCategories();
  const [error, setError] = useState<string | null>(null);
  const installmentDetails = getInstallmentSeriesDetails(expense);

  const initialValues = {
    description: expense.description,
    category_id: expense.category_id,
    amount: expense.amount,
    spent_at: expense.spent_at,
    notes: expense.notes || '',
  };

  return (
    <div className="space-y-10 max-w-2xl mx-auto">
      <Link
        href="/budget/expenses"
        className="inline-flex items-center gap-2 text-sm text-base-content/60 hover:text-base-content transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a gastos
      </Link>

      <section className="space-y-2">
        <span className="font-[family-name:var(--font-body)] text-primary uppercase tracking-[0.2em] text-[0.6875rem] font-semibold">
          Edición
        </span>
        <h1 className="font-[family-name:var(--font-headline)] text-4xl font-extrabold tracking-tight text-base-content">
          Editar gasto
        </h1>
        <p className="font-[family-name:var(--font-body)] text-base-content/60 mt-2">
          Modifica los detalles de tu gasto.
        </p>
      </section>

      {installmentDetails && (
        <section className="rounded-2xl bg-accent/10 p-5 text-sm text-base-content/70">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-accent">
            Gasto en cuotas
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <span>{installmentDetails.label}</span>
            <span>
              Total original: {formatCurrency(installmentDetails.totalAmount ?? 0, 2)}
            </span>
            <span>
              Cargo de esta cuota: {formatCurrency(installmentDetails.currentAmount, 2)}
            </span>
            <span>Total de cuotas: {installmentDetails.totalInstallments}</span>
            <span>
              Inicio: {installmentDetails.startDate ? formatDate(installmentDetails.startDate) : 'Sin fecha'}
            </span>
            <span>
              Fin estimado: {installmentDetails.endDate ? formatDate(installmentDetails.endDate) : 'Sin fecha'}
            </span>
          </div>
          <p className="mt-4 text-xs text-base-content/50">
            La descripción, categoría, monto y notas se aplicarán a toda la compra en cuotas. La fecha se mantiene por cuota para no romper el calendario.
          </p>
        </section>
      )}

      <Formik
        initialValues={initialValues}
        validationSchema={updateExpenseSchema}
        onSubmit={async (values, { setSubmitting }) => {
          setError(null);
          try {
            await updateExpense(expense.id, {
              description: values.description,
              category_id: values.category_id,
              amount: values.amount,
              spent_at: values.spent_at,
              notes: values.notes || undefined,
            });
            router.push('/budget/expenses');
          } catch (err: unknown) {
            setError(
              err instanceof Error
                ? err.message
                : 'Error al actualizar el gasto',
            );
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ isSubmitting, values }) => (
          <Form className="space-y-6">
            {error && (
              <div className="bg-error/10 text-error rounded-xl p-4 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-base-content/60 flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Descripción
              </label>
              <Field
                name="description"
                type="text"
                className="w-full bg-base-200 rounded-xl border-none px-4 py-3 text-sm text-base-content placeholder:text-base-content/40 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                placeholder="Ej: Compra en supermercado"
                disabled={isSubmitting}
              />
              <ErrorMessage
                name="description"
                component="div"
                className="text-error text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-base-content/60 flex items-center gap-2">
                <Tag className="w-4 h-4" />
                Categoría
              </label>
              <Field
                name="category_id"
                as="select"
                className="w-full bg-base-200 rounded-xl border-none px-4 py-3 text-sm text-base-content focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none"
                disabled={isSubmitting || categoriesLoading}
              >
                <option value="">Selecciona una categoría</option>
                {pillars.map((pillar) => (
                  <optgroup key={pillar.slug} label={pillar.spanish_name}>
                    {categories.filter(
                      (category) => category.pillar === pillar.slug,
                    ).map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.spanish_name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </Field>
              <ErrorMessage
                name="category_id"
                component="div"
                className="text-error text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-base-content/60 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Monto ({DEFAULT_CURRENCY})
                </label>
                <Field
                  name="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full bg-base-200 rounded-xl border-none px-4 py-3 text-sm text-base-content placeholder:text-base-content/40 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="0.00"
                  disabled={isSubmitting}
                />
                <ErrorMessage
                  name="amount"
                  component="div"
                  className="text-error text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-base-content/60 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Fecha
                </label>
                <Field
                  name="spent_at"
                  type="date"
                  className="w-full bg-base-200 rounded-xl border-none px-4 py-3 text-sm text-base-content focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  disabled={isSubmitting || Boolean(installmentDetails)}
                />
                <ErrorMessage
                  name="spent_at"
                  component="div"
                  className="text-error text-sm"
                />
                {installmentDetails && (
                  <p className="text-xs text-base-content/40">
                    La fecha se conserva individualmente en cada cuota.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-base-content/60 flex items-center gap-2">
                <StickyNote className="w-4 h-4" />
                Notas (opcional)
              </label>
              <Field
                name="notes"
                as="textarea"
                className="w-full bg-base-200 rounded-xl border-none px-4 py-3 text-sm text-base-content placeholder:text-base-content/40 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none h-24"
                placeholder="Notas adicionales sobre este gasto..."
                disabled={isSubmitting}
              />
              <div className="flex justify-between">
                <ErrorMessage
                  name="notes"
                  component="span"
                  className="text-error text-sm"
                />
                <span className="text-xs text-base-content/40">
                  {values.notes?.length || 0}/500
                </span>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Link
                href="/budget/expenses"
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-base-300 text-base-content rounded-full text-sm font-bold hover:bg-base-300/80 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary/10 text-primary rounded-full text-sm font-bold hover:bg-primary/20 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Actualizando...
                  </>
                ) : (
                  <>
                    <Pencil className="w-4 h-4" />
                    Guardar cambios
                  </>
                )}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}
