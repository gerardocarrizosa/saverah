import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getBudgetSummary,
  getIncome,
  getMonthRange,
  isMonthFormatError,
} from "@/lib/api/budget";
import { redirect } from "next/navigation";
import { BudgetHero } from "@/components/budget/BudgetHero";
import { IncomePlanningPanel } from "@/components/budget/IncomePlanningPanel";
import { PillarSummary } from "@/components/budget/PillarSummary";
import { RegisterIncomeButton } from "@/components/budget/RegisterIncomeButton";
import { QuickLogPanel } from "@/components/budget/QuickLogPanel";
import { MonthNavigation } from "@/components/ui/MonthNavigation";
import { VisibilityToggle } from "@/components/ui/VisibilityToggle";
import { PieChart, Settings } from "lucide-react";
import Link from "next/link";

interface BudgetPageProps {
  searchParams?: Promise<{ month?: string }>;
}

function getMonthLabel(month: string): string {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("es-MX", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
}

export default async function BudgetPage({ searchParams }: BudgetPageProps) {
  const resolvedSearchParams = await searchParams;
  const selectedMonth = resolvedSearchParams?.month;
  let monthContext = getMonthRange().month;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch all budget data in parallel
  let summary: Awaited<ReturnType<typeof getBudgetSummary>>;
  let income: Awaited<ReturnType<typeof getIncome>>;

  try {
    monthContext = getMonthRange(selectedMonth).month;
    [summary, income] = await Promise.all([
      getBudgetSummary(user.id, selectedMonth),
      getIncome(user.id, selectedMonth),
    ]);
  } catch (error) {
    if (!isMonthFormatError(error)) throw error;
    monthContext = getMonthRange().month;
    [summary, income] = await Promise.all([
      getBudgetSummary(user.id),
      getIncome(user.id),
    ]);
  }

  const balance = summary.projected_balance;

  const hasBudgetActivity =
    income.length > 0 ||
    summary.expected_income > 0 ||
    summary.allocation !== null;

  if (!hasBudgetActivity) {
    return (
      <main className="space-y-8">
        <header className="flex gap-2 justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              Plan mensual
            </p>
            <span className="rounded-full bg-base-300 px-3 py-1 text-center text-[10px] font-bold uppercase tracking-widest text-base-content/50">
              {getMonthLabel(monthContext)}
            </span>
          </div>
          <div className="flex gap-3 sm:flex-row sm:items-center lg:items-end">
            <VisibilityToggle />
            <Link href="/budget/configuration" className="btn btn-circle">
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </header>
        <div className="bg-base-200 rounded-2xl p-12 text-center">
          <div className="flex justify-center mb-6">
            <div className="p-6 rounded-3xl bg-gradient-to-br from-success/10 via-primary/10 to-error/10">
              <PieChart className="w-12 h-12 text-primary" />
            </div>
          </div>
          <h2 className="text-2xl font-bold mb-3 font-[family-name:var(--font-headline)]">
            Comienza tu viaje financiero
          </h2>
          <p className="text-base-content/60 max-w-lg mx-auto mb-8">
            Configura tus fuentes de ingreso y distribución por pilares, o
            registra dinero recibido para ver el avance del mes.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/budget/configuration"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary/10 text-primary rounded-full text-sm font-bold hover:bg-primary/20 transition-colors"
            >
              <Settings className="w-5 h-5" />
              Configuración
            </Link>
            <RegisterIncomeButton />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-8">
      <header className="flex gap-2 justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Plan mensual
          </p>
          <span className="rounded-full bg-base-300 px-3 py-1 text-center text-[10px] font-bold uppercase tracking-widest text-base-content/50">
            {getMonthLabel(monthContext)}
          </span>
        </div>
        <div className="flex gap-3 sm:flex-row sm:items-center lg:items-end">
          <VisibilityToggle />
          <Link href="/budget/configuration" className="btn btn-circle">
            <Settings className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <MonthNavigation
        selectedMonth={monthContext}
        basePath="/budget"
        inactiveBackground="base-200"
      />

      <BudgetHero
        expectedIncome={summary.expected_income}
        receivedIncome={summary.received_income}
        pendingIncome={summary.pending_income}
        balance={balance}
        availableNow={summary.available_now}
        selectedMonth={monthContext}
      />

      <QuickLogPanel selectedMonth={monthContext} />

      <section className="grid grid-cols-1 gap-8" id="progreso-mensual">
        <IncomePlanningPanel summary={summary} />
        <PillarSummary pillars={summary.pillars} />
      </section>
    </main>
  );
}
