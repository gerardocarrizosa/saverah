import Link from "next/link";
import { IncomeList } from "@/components/budget/IncomeList";
import { MonthNavigation } from "@/components/ui/MonthNavigation";
import type { Income, IncomeSource } from "@/types/budget.types";
import { formatCurrency } from "@/lib/utils/currency";
import {
  TrendingUp,
  Plus,
  ArrowLeft,
  Briefcase,
  LineChart,
  Settings,
} from "lucide-react";

interface IncomeInsights {
  total: number;
  count: number;
  steadyCount: number;
  variableCount: number;
}

interface IncomePageContentProps {
  income: Income[];
  incomeSources: IncomeSource[];
  insights: IncomeInsights;
  selectedMonth: string;
}

export function IncomePageContent({
  income,
  incomeSources,
  insights,
  selectedMonth,
}: IncomePageContentProps) {
  const totalStr = formatCurrency(insights.total, 0);
  const [totalWhole, totalCents] = totalStr.includes(".")
    ? totalStr.split(".")
    : [totalStr, "00"];
  const [year, monthNumber] = selectedMonth.split("-").map(Number);
  const monthDate = new Date(Date.UTC(year, monthNumber - 1, 1));
  const monthLabel = new Intl.DateTimeFormat("es-MX", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(monthDate);

  return (
    <div className="space-y-10">
      {/* Back Navigation */}
      <Link
        href={`/budget?month=${selectedMonth}`}
        className="inline-flex items-center gap-2 text-sm text-base-content/60 hover:text-base-content transition-colors -my-1"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a presupuesto
      </Link>

      {/* Header + CTA */}
      <div className="flex items-start justify-between gap-4 mb-4!">
        <section className="space-y-2">
          <span className="font-(family-name:--font-body) text-success uppercase tracking-[0.2em] text-[0.6875rem] font-semibold">
            Registro de movimientos
          </span>
          <h1 className="font-(family-name:--font-headline) text-4xl font-extrabold tracking-tight text-base-content">
            Ingresos del mes
          </h1>
          <p className="font-(family-name:--font-body) text-base-content/60 mt-2 max-w-[80%]">
            {monthLabel}
          </p>
        </section>

        <Link
          href="/budget/income/new"
          className="shrink-0 inline-flex items-center gap-2 px-6 py-3 bg-success/10 text-success rounded-full text-sm font-bold hover:bg-success/20 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Nuevo ingreso</span>
          <span className="sm:hidden">Nuevo</span>
        </Link>
      </div>

      <div className="my-4! flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <MonthNavigation
          selectedMonth={selectedMonth}
          basePath="/budget/income"
          variant="success"
        />
        <Link
          href="/budget/configuration"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-base-300 px-4 py-2 text-sm font-bold text-base-content transition-colors hover:bg-base-300/80"
        >
          <Settings className="h-4 w-4" />
          Configurar fuentes
        </Link>
      </div>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Total Hero */}
        <div className="md:col-span-7 bg-base-200 rounded-xl p-6 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <p className="font-(family-name:--font-body) text-base-content/60 text-xs font-bold uppercase tracking-wider">
              Total de ingresos
            </p>
            <div className="p-1.5 rounded-lg bg-success/10">
              <TrendingUp className="w-4 h-4 text-success" />
            </div>
          </div>
          <h2 className="font-(family-name:--font-headline) text-5xl md:text-6xl font-bold tracking-tighter text-base-content leading-none mb-4">
            {totalWhole}
            <span className="text-base-content/40">.{totalCents}</span>
          </h2>
          <p className="font-(family-name:--font-body) text-[10px] text-base-content/40 uppercase tracking-widest">
            {insights.count} {insights.count === 1 ? "registro" : "registros"}
          </p>
        </div>

        {/* Right Column: Steady + Variable */}
        <div className="md:col-span-5 space-y-4">
          {/* Steady Income */}
          <div className="bg-base-200 rounded-xl p-6 space-y-2">
            <div className="flex items-center justify-between mb-1">
              <p className="font-(family-name:--font-body) text-base-content/60 text-xs font-bold uppercase tracking-wider">
                Ingresos fijos
              </p>
              <div className="p-1.5 rounded-lg bg-base-300">
                <Briefcase className="w-4 h-4 text-base-content/70" />
              </div>
            </div>
            <p className="font-(family-name:--font-headline) text-2xl font-bold text-base-content">
              {insights.steadyCount}
            </p>
            <p className="text-[10px] text-base-content/40 uppercase tracking-widest">
              Registros estables
            </p>
          </div>

          {/* Variable Income */}
          <div className="bg-base-200 rounded-xl p-6 space-y-2">
            <div className="flex items-center justify-between mb-1">
              <p className="font-(family-name:--font-body) text-base-content/60 text-xs font-bold uppercase tracking-wider">
                Ingresos variables
              </p>
              <div className="p-1.5 rounded-lg bg-base-300">
                <LineChart className="w-4 h-4 text-base-content/70" />
              </div>
            </div>
            <p className="font-(family-name:--font-headline) text-2xl font-bold text-base-content">
              {insights.variableCount}
            </p>
            <p className="text-[10px] text-base-content/40 uppercase tracking-widest">
              Registros variables
            </p>
          </div>
        </div>
      </section>

      {/* Income List */}
      <section className="space-y-6">
        <div className="flex flex-col gap-3 px-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-(family-name:--font-headline) text-2xl font-bold tracking-tight">
              Historial de ingresos
            </h2>
            <p className="mt-1 text-sm text-base-content/60">
              {incomeSources.length > 0
                ? "Registros de dinero recibido durante el mes seleccionado."
                : "Si necesitas fuentes planificadas, configúralas desde presupuesto."}
            </p>
          </div>
        </div>

        <IncomeList income={income} incomeSources={incomeSources} />
      </section>
    </div>
  );
}
