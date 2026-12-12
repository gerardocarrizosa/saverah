'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { createExpenseSchema } from '@/lib/validations/budget.schemas';
import { useBudget } from '@/hooks/useBudget';
import { useBudgetCategories } from '@/hooks/useBudgetCategories';
import { DEFAULT_CURRENCY } from '@/config/constants';
import {
  FileText,
  Calendar,
  DollarSign,
  Tag,
  StickyNote,
  AlertCircle,
  ArrowLeft,
  Loader2,
  Plus,
  Repeat,
} from 'lucide-react';

interface ExpenseFormValues {
  description: string;
  category_id: string;
  amount: number;
  spent_at: string;
  notes: string;
  is_installment: boolean;
  installment_count: number | '';
}

const initialValues: ExpenseFormValues = {
  description: '',
  category_id: '',
  amount: 0,
  spent_at: new Date().toISOString().split('T')[0],
  notes: '',
  is_installment: false,
  installment_count: '',
};

export default function NewExpensePage() {
  const router = useRouter();
  const { addExpense } = useBudget();
  const { pillars, categories, loading: categoriesLoading } = useBudgetCategories();
  const [error, setError] = useState<string | null>(null);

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
        <span className="font-[family-name:var(--font-body)] text-accent uppercase tracking-[0.2em] text-[0.6875rem] font-semibold">
          Nuevo registro
        </span>
        <h1 className="font-[family-name:var(--font-headline)] text-4xl font-extrabold tracking-tight text-base-content">
          Registrar gasto
        </h1>
        <p className="font-[family-name:var(--font-body)] text-base-content/60 mt-2">
          Agrega un nuevo gasto a tu presupuesto.
        </p>
      </section>

      <Formik
        initialValues={initialValues}
        validationSchema={createExpenseSchema}
        onSubmit={async (values, { setSubmitting }) => {
          setError(null);
          try {
            const baseExpense = {
              description: values.description,
              category_id: values.category_id,
              amount: values.amount,
              spent_at: values.spent_at,
              notes: values.notes || undefined,
            };

            await addExpense(
              values.is_installment
                ? {
                    ...baseExpense,
                    is_installment: true,
                    installment_count: Number(values.installment_count),
                  }
                : baseExpense,
            );
            router.push('/budget/expenses');
          } catch (err: unknown) {
            setError(
              err instanceof Error
                ? err.message
                : 'Error al registrar el gasto',
            );
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ isSubmitting, values, setFieldValue }) => (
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
                  disabled={isSubmitting}
                />
                <ErrorMessage
                  name="spent_at"
                  component="div"
                  className="text-error text-sm"
                />
              </div>
            </div>

            <div className="space-y-3 rounded-2xl bg-base-200 p-4">
              <label className="text-xs font-bold uppercase tracking-widest text-base-content/60 flex items-center gap-2">
                <Repeat className="w-4 h-4" />
                Tipo de pago
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFieldValue('is_installment', false);
                    setFieldValue('installment_count', '');
                  }}
                  className={`rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
                    !values.is_installment
                      ? 'bg-accent/10 text-accent'
                      : 'bg-base-300 text-base-content/60 hover:text-base-content'
                  }`}
                >
                  Pago único
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFieldValue('is_installment', true);
                    setFieldValue('installment_count', values.installment_count || 2);
                  }}
                  className={`rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
                    values.is_installment
                      ? 'bg-accent/10 text-accent'
                      : 'bg-base-300 text-base-content/60 hover:text-base-content'
                  }`}
                >
                  En cuotas
                </button>
              </div>

              {values.is_installment && (
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-base-content/60">
                    Cantidad de cuotas
                  </label>
                  <Field
                    name="installment_count"
                    type="number"
                    min="2"
                    step="1"
                    className="w-full bg-base-300 rounded-xl border-none px-4 py-3 text-sm text-base-content placeholder:text-base-content/40 focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all"
                    disabled={isSubmitting}
                  />
                  <ErrorMessage
                    name="installment_count"
                    component="div"
                    className="text-error text-sm"
                  />
                  <p className="text-xs text-base-content/50 leading-relaxed">
                    Cuando eliges cuotas, el monto es el total de la compra. Saverah
                    registrará una cuota mensual desde la fecha seleccionada.
                  </p>
                </div>
              )}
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
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-accent/10 text-accent rounded-full text-sm font-bold hover:bg-accent/20 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Registrar gasto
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
