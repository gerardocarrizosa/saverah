import Link from "next/link";
import { ArrowDownToLine, ListChecks } from "lucide-react";

interface QuickLogPanelProps {
  selectedMonth: string;
}

const getActions = (selectedMonth: string) =>
  [
    {
      href: "/budget/income/new",
      label: "Registrar ingreso",
      description:
        "Agrega dinero que ya recibiste y actualiza el progreso del mes.",
      cta: "Registrar",
      icon: ArrowDownToLine,
      className: "text-secondary",
    },
    {
      href: `/budget/income?month=${selectedMonth}`,
      label: "Ver ingresos",
      description: "Revisa los ingresos registrados durante este mes.",
      cta: "Revisar",
      icon: ListChecks,
      className: "text-primary",
    },
  ] as const;

export function QuickLogPanel({ selectedMonth }: QuickLogPanelProps) {
  const actions = getActions(selectedMonth);

  return (
    <section className="space-y-4" aria-labelledby="budget-actions-title">
      <div className="flex flex-col gap-2 px-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-base-content/40">
            Acciones rápidas
          </p>
          <h2
            id="budget-actions-title"
            className="font-(family-name:--font-headline) text-xl font-bold tracking-tight"
          >
            Mantén el mes actualizado
          </h2>
        </div>
      </div>

      <div className="flex gap-4">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.href}
              href={action.href}
              className="group flex flex-1 items-center justify-between gap-3 rounded-2xl bg-base-200 px-4 py-3 transition-colors hover:bg-base-300"
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-6 w-6 ${action.className}`} />
                <div>
                  <h3 className="font-(family-name:--font-headline) text-base font-bold tracking-tight text-base-content">
                    {action.label}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-base-content/55">
                    {action.description}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
