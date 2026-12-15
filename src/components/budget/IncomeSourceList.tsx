import Link from "next/link";
import type { IncomeSource, IncomeSourceFrequency } from "@/types/budget.types";
import { Repeat, Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/utils/currency";
import { DeleteIncomeSourceButton } from "@/components/budget/DeleteIncomeSourceButton";

interface IncomeSourceListProps {
  incomeSources: IncomeSource[];
}

const FREQUENCY_LABELS: Record<IncomeSourceFrequency, string> = {
  weekly: "Semanal",
  fortnightly: "Quincenal",
  twice_monthly: "Dos veces al mes",
  monthly: "Mensual",
  custom: "Personalizado",
};

export function IncomeSourceList({ incomeSources }: IncomeSourceListProps) {
  if (incomeSources.length === 0) {
    return (
      <div className="rounded-2xl bg-base-200 p-10 text-center">
        <div className="mb-5 flex justify-center">
          <div className="rounded-3xl bg-success/10 p-5">
            <Wallet className="h-10 w-10 text-success" />
          </div>
        </div>
        <h3 className="mb-2 font-[family-name:var(--font-headline)] text-xl font-bold">
          No hay fuentes planificadas
        </h3>
        <p className="mx-auto mb-6 max-w-lg text-sm text-base-content/60">
          Crea ingresos recurrentes para que Presupuesto calcule objetivos por pilar antes de registrar el dinero recibido.
        </p>
        <Link
          href="/budget/income/sources/new"
          className="inline-flex items-center gap-2 rounded-full bg-success/10 px-6 py-3 text-sm font-bold text-success transition-colors hover:bg-success/20"
        >
          Crear fuente planificada
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-base-200">
      {incomeSources.map((source) => (
        <div
          key={source.id}
          className="group flex items-center justify-between border-b border-base-content/5 p-4 transition-colors last:border-b-0 hover:bg-base-300"
        >
          <Link
            href={`/budget/income/sources/${source.id}/edit`}
            className="flex min-w-0 flex-1 items-center gap-5"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="truncate font-[family-name:var(--font-headline)] font-bold text-base-content">
                  {source.source}
                </h4>
                {!source.is_active && (
                  <span className="rounded-full bg-base-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-base-content/50">
                    Inactiva
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1 font-[family-name:var(--font-body)] text-[10px] font-bold uppercase tracking-widest text-success">
                  <Repeat className="h-3 w-3" />
                  {FREQUENCY_LABELS[source.frequency]}
                </span>
              </div>
            </div>
          </Link>

          <div className="ml-4 flex shrink-0 items-center gap-4">
            <span className="font-[family-name:var(--font-headline)] text-base-content">
              {formatCurrency(source.amount)}
            </span>

            <DeleteIncomeSourceButton
              incomeSourceId={source.id}
              className="inline-flex items-center gap-1.5 rounded-full p-2 text-xs font-bold uppercase tracking-wider transition-all"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
