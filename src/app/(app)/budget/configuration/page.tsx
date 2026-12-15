import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Plus, Settings } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getBudgetSummary, getIncomeSources } from "@/lib/api/budget";
import { AllocationForm } from "@/components/budget/AllocationForm";
import { IncomeSourceList } from "@/components/budget/IncomeSourceList";

export const metadata = {
  title: "Configuración del presupuesto | Saverah",
};

export default async function BudgetConfigurationPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [summary, incomeSources] = await Promise.all([
    getBudgetSummary(user.id),
    getIncomeSources(user.id),
  ]);

  return (
    <main className="space-y-10">
      <Link
        href="/budget"
        className="inline-flex items-center gap-2 text-sm text-base-content/60 transition-colors hover:text-base-content"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a presupuesto
      </Link>

      <header className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            <Settings className="h-4 w-4" />
            Configuración
          </span>
          <h1 className="font-[family-name:var(--font-headline)] text-4xl font-extrabold tracking-tight text-base-content sm:text-5xl">
            Configuración del presupuesto
          </h1>
          <p className="text-sm leading-6 text-base-content/60 sm:text-base">
            Ajusta las reglas que Saverah usa para calcular tu plan mensual:
            fuentes de ingreso esperadas y distribución por pilares.
          </p>
        </div>
      </header>

      <section className="rounded-[2rem] bg-base-200 p-6 sm:p-8">
        <AllocationForm initialAllocation={summary.allocation} />
      </section>

      <section className="space-y-6">
        <div className="flex flex-col gap-3 px-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Ingreso esperado
            </p>
            <h2 className="font-[family-name:var(--font-headline)] text-2xl font-bold tracking-tight">
              Fuentes de ingreso
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-base-content/60">
              Define ingresos recurrentes o planificados. Las fuentes fijas
              alimentan los objetivos por pilar; las variables se muestran como
              ingreso extra esperado.
            </p>
          </div>
          <Link
            href="/budget/income/sources/new"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-base-300 px-4 py-2 text-sm font-bold text-base-content transition-colors hover:bg-base-300/80"
          >
            <Plus className="h-4 w-4" />
            Nueva fuente
          </Link>
        </div>

        <IncomeSourceList incomeSources={incomeSources} />
      </section>
    </main>
  );
}
