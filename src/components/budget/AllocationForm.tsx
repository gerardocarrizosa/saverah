'use client';

import { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { Loader2, PieChart, Save, AlertCircle } from 'lucide-react';
import { pillarAllocationSchema } from '@/lib/validations/budget.schemas';
import { useBudget } from '@/hooks/useBudget';
import type { MonthlyPillarAllocation, PillarAllocationInput } from '@/types/budget.types';

type AllocationFormProps = {
  month: string;
  initialAllocation: MonthlyPillarAllocation | null;
};

const DEFAULT_VALUES = {
  necessary_percentage: 50,
  investments_percentage: 15,
  savings_percentage: 20,
  leisure_percentage: 15,
};

export function AllocationForm({ month, initialAllocation }: AllocationFormProps) {
  const { savePillarAllocation } = useBudget();
  const [savedAllocation, setSavedAllocation] = useState(initialAllocation);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const initialValues: PillarAllocationInput = {
    month,
    necessary_percentage: initialAllocation?.necessary_percentage ?? DEFAULT_VALUES.necessary_percentage,
    investments_percentage: initialAllocation?.investments_percentage ?? DEFAULT_VALUES.investments_percentage,
    savings_percentage: initialAllocation?.savings_percentage ?? DEFAULT_VALUES.savings_percentage,
    leisure_percentage: initialAllocation?.leisure_percentage ?? DEFAULT_VALUES.leisure_percentage,
  };

  return (
    <section className="rounded-2xl bg-base-200 p-6 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            Asignación mensual
          </p>
          <h2 className="font-[family-name:var(--font-headline)] text-2xl font-bold tracking-tight">
            Define tus cuatro pilares
          </h2>
          <p className="mt-2 text-sm text-base-content/60">
            {savedAllocation
              ? 'Estos porcentajes se guardan solo para el mes seleccionado.'
              : 'Crea una asignación mensual para comparar tus pilares.'}
          </p>
        </div>
        <div className="rounded-2xl bg-primary/10 p-3 text-primary">
          <PieChart className="h-5 w-5" />
        </div>
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={pillarAllocationSchema}
        enableReinitialize
        onSubmit={async (values, { setSubmitting }) => {
          setError(null);
          setSuccess(false);
          try {
            const allocation = await savePillarAllocation(values);
            setSavedAllocation(allocation);
            setSuccess(true);
          } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Error al guardar la asignación');
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ isSubmitting, values }) => {
          const total =
            Number(values.necessary_percentage || 0) +
            Number(values.investments_percentage || 0) +
            Number(values.savings_percentage || 0) +
            Number(values.leisure_percentage || 0);

          return (
            <Form className="space-y-5">
              {error && (
                <div className="flex items-center gap-2 rounded-xl bg-error/10 p-3 text-sm text-error">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}

              {success && (
                <div className="rounded-xl bg-success/10 p-3 text-sm font-semibold text-success">
                  Asignación guardada correctamente.
                </div>
              )}

              <Field name="month" type="hidden" />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ['necessary_percentage', 'Gastos necesarios'],
                  ['investments_percentage', 'Inversiones'],
                  ['savings_percentage', 'Ahorros'],
                  ['leisure_percentage', 'Ocio'],
                ].map(([name, label]) => (
                  <label key={name} className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-base-content/60">
                      {label}
                    </span>
                    <Field
                      name={name}
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      className="w-full rounded-xl border-none bg-base-300 px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/30"
                      disabled={isSubmitting}
                    />
                    <ErrorMessage name={name} component="p" className="text-xs text-error" />
                  </label>
                ))}
              </div>

              <ErrorMessage name="" component="p" className="text-sm text-error" />

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className={`text-sm font-bold ${Math.round(total * 100) === 10000 ? 'text-success' : 'text-error'}`}>
                  Total: {total.toFixed(2)}%
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary/10 px-6 py-3 text-sm font-bold text-primary transition-colors hover:bg-primary/20 disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Guardar asignación
                </button>
              </div>
            </Form>
          );
        }}
      </Formik>
    </section>
  );
}
