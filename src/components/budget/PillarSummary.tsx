import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type { PillarSummary as PillarSummaryType } from "@/types/budget.types";
import { formatCurrency } from "@/lib/utils/currency";

type PillarSummaryProps = {
  pillars: PillarSummaryType[];
};

const STATUS_COPY: Record<
  PillarSummaryType["status"],
  { label: string; className: string }
> = {
  "no-allocation": {
    label: "Sin asignación",
    className: "text-info bg-info/10",
  },
  "no-income": {
    label: "Sin ingresos base",
    className: "text-info bg-info/10",
  },
  ok: {
    label: "Dentro del objetivo",
    className: "text-success bg-success/10",
  },
  warning: {
    label: "Cerca del objetivo",
    className: "text-warning bg-warning/10",
  },
  exceeded: {
    label: "Objetivo excedido",
    className: "text-error bg-error/10",
  },
};

function StatusIcon({ status }: { status: PillarSummaryType["status"] }) {
  if (status === "ok") return <CheckCircle2 className="h-4 w-4" />;
  if (status === "warning" || status === "exceeded")
    return <AlertCircle className="h-4 w-4" />;
  return <Info className="h-4 w-4" />;
}

export function PillarSummary({ pillars }: PillarSummaryProps) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 px-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-[family-name:var(--font-headline)] text-2xl font-bold tracking-tight">
            Resumen por pilar
          </h2>
          <p className="mt-1 text-sm text-base-content/60">
            Compara tu objetivo mensual basado en ingresos fijos contra el gasto
            real.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {pillars.map((pillar) => {
          const status = STATUS_COPY[pillar.status];
          const usage = pillar.target_usage_percentage ?? 0;

          return (
            <article
              key={pillar.pillar}
              className="rounded-2xl bg-base-200 p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-(family-name:--font-headline) text-xl font-bold">
                    {pillar.spanish_name}
                  </h3>
                  <p className="mt-1 text-xs font-bold uppercase tracking-widest text-base-content/40">
                    {pillar.percentage === null
                      ? "Sin porcentaje"
                      : `${pillar.percentage}% asignado`}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full p-2 text-[10px] font-bold uppercase tracking-wider ${status.className}`}
                >
                  <StatusIcon status={pillar.status} />
                  {/* {status.label} */}
                </span>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-base-content/40">
                      Objetivo
                    </p>
                    <p className="font-bold">
                      {pillar.target_amount === null
                        ? "No disponible"
                        : formatCurrency(pillar.target_amount, 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-base-content/40">
                      Actual
                    </p>
                    <p className="font-bold">
                      {formatCurrency(pillar.actual_amount, 0)}
                    </p>
                  </div>
                </div>

                {pillar.remaining_amount !== null && (
                  <p className="text-sm text-base-content/60">
                    Restante:{" "}
                    <span className="font-bold text-base-content">
                      {formatCurrency(pillar.remaining_amount, 0)}
                    </span>
                  </p>
                )}

                {pillar.target_usage_percentage !== null ? (
                  <div className="space-y-2">
                    <div className="h-2 overflow-hidden rounded-full bg-base-300">
                      <div
                        className={`h-full rounded-full ${pillar.status === "exceeded" ? "bg-error" : pillar.status === "warning" ? "bg-warning" : "bg-success"}`}
                        style={{ width: `${Math.min(usage, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-base-content/40">
                      {Math.round(usage)}% del objetivo usado
                    </p>
                  </div>
                ) : (
                  <p className="rounded-xl bg-base-300 p-3 text-xs text-base-content/60">
                    {pillar.status === "no-income"
                      ? "Agrega una fuente fija activa para calcular el objetivo monetario."
                      : "Crea una asignación mensual para comparar tus pilares."}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
