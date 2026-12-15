import { CircleDollarSign, TrendingUp, Wallet } from "lucide-react";
import type { BudgetSummary } from "@/types/budget.types";
import { formatCurrency } from "@/lib/utils/currency";

type IncomePlanningPanelProps = {
  summary: BudgetSummary;
};

export function IncomePlanningPanel({ summary }: IncomePlanningPanelProps) {
  const progress =
    summary.expected_income > 0
      ? Math.min(100, (summary.received_income / summary.expected_income) * 100)
      : 0;

  return (
    <section className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-12">
        <article className="rounded-2xl bg-base-200 p-6 lg:col-span-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-base-content/40">
                Progreso esperado
              </p>
              <h3 className="mt-1 font-(family-name:--font-headline) text-2xl font-bold">
                {Math.round(progress)}% recibido
              </h3>
            </div>
            <div className="rounded-2xl bg-success/10 p-3 text-success">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>

          <div className="mb-4 h-3 overflow-hidden rounded-full bg-base-300">
            <div
              className="h-full rounded-full bg-success transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          <dl className="grid grid-cols-3 gap-3 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-widest text-base-content/40">
                Esperado
              </dt>
              <dd className="font-bold">
                {formatCurrency(summary.expected_income, 0)}
              </dd>
              {summary.extra_income > 0 && (
                <dd className="mt-1 text-[11px] text-base-content/50">
                  Base {formatCurrency(summary.planned_income, 0)} + extra{" "}
                  {formatCurrency(summary.extra_income, 0)}
                </dd>
              )}
            </div>
            <div>
              <dt className="text-xs uppercase tracking-widest text-base-content/40">
                Recibido
              </dt>
              <dd className="font-bold text-success">
                {formatCurrency(summary.received_income, 0)}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-widest text-base-content/40">
                Pendiente
              </dt>
              <dd className="font-bold text-warning">
                {formatCurrency(summary.pending_income, 0)}
              </dd>
            </div>
          </dl>
        </article>

        <article className="rounded-2xl bg-base-200 p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-widest text-base-content/40">
              Caja vs proyección
            </p>
            <Wallet className="h-5 w-5 text-secondary" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-widest text-base-content/40">
                Disponible ahora
              </p>
              <p className="font-[family-name:var(--font-headline)] text-2xl font-bold text-secondary">
                {formatCurrency(summary.available_now, 0)}
              </p>
              <p className="mt-1 text-xs text-base-content/50">
                Recibido menos gastos reales.
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-base-content/40">
                Balance proyectado
              </p>
              <p className="font-[family-name:var(--font-headline)] text-2xl font-bold text-primary">
                {formatCurrency(summary.projected_balance, 0)}
              </p>
              <p className="mt-1 text-xs text-base-content/50">
                Esperado menos gastos reales.
              </p>
            </div>
          </div>
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-base-300 p-3 text-xs text-base-content/60">
            <CircleDollarSign className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            Los pilares usan ingresos fijos; el ingreso extra queda visible para
            que decidas si va a ocio, inversiones o ahorro.
          </div>
        </article>
      </div>
    </section>
  );
}
