"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Formik, Form, Field, ErrorMessage } from "formik";
import {
  createIncomeSourceSchema,
  type CreateIncomeSourceInput,
} from "@/lib/validations/budget.schemas";
import { INCOME_SOURCE_FREQUENCIES, INCOME_TYPES, DEFAULT_CURRENCY } from "@/config/constants";
import type { IncomeSource } from "@/types/budget.types";
import api from "@/lib/axios";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  DollarSign,
  FileText,
  Loader2,
  Pencil,
  Repeat,
  Save,
  StickyNote,
} from "lucide-react";

type IncomeSourceFormProps = {
  incomeSource?: IncomeSource;
};

type IncomeSourceFormValues = {
  source: string;
  type: "steady" | "variable" | "other";
  amount: number;
  frequency: "weekly" | "fortnightly" | "twice_monthly" | "monthly" | "custom";
  is_active: boolean;
  notes: string;
};

function toFormValues(incomeSource?: IncomeSource): IncomeSourceFormValues {
  return {
    source: incomeSource?.source ?? "",
    type: incomeSource?.type ?? "steady",
    amount: incomeSource?.amount ?? 0,
    frequency: incomeSource?.frequency ?? "monthly",
    is_active: incomeSource?.is_active ?? true,
    notes: incomeSource?.notes ?? "",
  };
}

function toPayload(values: IncomeSourceFormValues): CreateIncomeSourceInput {
  return {
    source: values.source,
    type: values.type,
    amount: Number(values.amount),
    frequency: values.frequency,
    is_active: values.is_active,
    notes: values.notes || undefined,
  };
}

export function IncomeSourceForm({ incomeSource }: IncomeSourceFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const isEditing = Boolean(incomeSource);

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <Link
        href="/budget/configuration"
        className="inline-flex items-center gap-2 text-sm text-base-content/60 transition-colors hover:text-base-content"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a configuración
      </Link>

      <section className="space-y-2">
        <span className="font-[family-name:var(--font-body)] text-success uppercase tracking-[0.2em] text-[0.6875rem] font-semibold">
          {isEditing ? "Editar planificación" : "Nuevo ingreso esperado"}
        </span>
        <h1 className="font-[family-name:var(--font-headline)] text-4xl font-extrabold tracking-tight text-base-content">
          {isEditing ? "Editar fuente planificada" : "Crear fuente planificada"}
        </h1>
        <p className="font-[family-name:var(--font-body)] text-base-content/60">
          Define ingresos recurrentes: las fuentes fijas calculan pilares y las variables quedan como extra.
        </p>
      </section>

      <Formik
        initialValues={toFormValues(incomeSource)}
        validationSchema={createIncomeSourceSchema}
        onSubmit={async (values, { setSubmitting }) => {
          setError(null);
          try {
            const payload = toPayload(values);
            if (incomeSource) {
              await api.patch(`/budget/income/sources/${incomeSource.id}`, payload);
            } else {
              await api.post("/budget/income/sources", payload);
            }
            router.push("/budget/configuration");
            router.refresh();
          } catch (err: unknown) {
            setError(
              err instanceof Error
                ? err.message
                : "Error al guardar la fuente planificada",
            );
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ isSubmitting, values }) => (
          <Form className="space-y-6">
            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-error/10 p-4 text-error">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-base-content/60">
                <Briefcase className="h-4 w-4" />
                Fuente de ingreso
              </label>
              <Field
                name="source"
                type="text"
                className="w-full rounded-xl border-none bg-base-200 px-4 py-3 text-sm text-base-content transition-all placeholder:text-base-content/40 focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Ej: Salario principal"
                disabled={isSubmitting}
              />
              <ErrorMessage name="source" component="div" className="text-sm text-error" />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-base-content/60">
                  <FileText className="h-4 w-4" />
                  Tipo
                </label>
                <Field
                  name="type"
                  as="select"
                  className="w-full appearance-none rounded-xl border-none bg-base-200 px-4 py-3 text-sm text-base-content transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
                  disabled={isSubmitting}
                >
                  {INCOME_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </Field>
                <ErrorMessage name="type" component="div" className="text-sm text-error" />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-base-content/60">
                  <DollarSign className="h-4 w-4" />
                  Monto mensual esperado ({DEFAULT_CURRENCY})
                </label>
                <Field
                  name="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full rounded-xl border-none bg-base-200 px-4 py-3 text-sm text-base-content transition-all placeholder:text-base-content/40 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="0.00"
                  disabled={isSubmitting}
                />
                <ErrorMessage name="amount" component="div" className="text-sm text-error" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-base-content/60">
                <Repeat className="h-4 w-4" />
                Frecuencia
              </label>
              <Field
                name="frequency"
                as="select"
                className="w-full appearance-none rounded-xl border-none bg-base-200 px-4 py-3 text-sm text-base-content transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
                disabled={isSubmitting}
              >
                {INCOME_SOURCE_FREQUENCIES.map((frequency) => (
                  <option key={frequency.value} value={frequency.value}>
                    {frequency.label}
                  </option>
                ))}
              </Field>
              <ErrorMessage name="frequency" component="div" className="text-sm text-error" />
              <p className="text-xs text-base-content/50">
                Se usa solo como referencia de cómo recibes este ingreso; el monto siempre representa el total mensual esperado.
              </p>
            </div>

            <label className="flex items-center justify-between gap-4 rounded-xl bg-base-200 px-4 py-3 text-sm">
              <span>
                <span className="block font-bold">Fuente activa</span>
                <span className="text-xs text-base-content/50">
                  Las fuentes inactivas no cuentan para el ingreso esperado.
                </span>
              </span>
              <Field
                name="is_active"
                type="checkbox"
                className="toggle toggle-success"
                disabled={isSubmitting}
              />
            </label>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-base-content/60">
                <StickyNote className="h-4 w-4" />
                Notas (opcional)
              </label>
              <Field
                name="notes"
                as="textarea"
                className="h-24 w-full resize-none rounded-xl border-none bg-base-200 px-4 py-3 text-sm text-base-content transition-all placeholder:text-base-content/40 focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Notas sobre esta fuente..."
                disabled={isSubmitting}
              />
              <div className="flex justify-between">
                <ErrorMessage name="notes" component="span" className="text-sm text-error" />
                <span className="text-xs text-base-content/40">
                  {values.notes?.length || 0}/500
                </span>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Link
                href="/budget/configuration"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-base-300 px-6 py-3 text-sm font-bold text-base-content transition-colors hover:bg-base-300/80"
              >
                <ArrowLeft className="h-4 w-4" />
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-success/10 px-6 py-3 text-sm font-bold text-success transition-colors hover:bg-success/20 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : isEditing ? (
                  <>
                    <Pencil className="h-4 w-4" />
                    Actualizar
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Guardar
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
