"use client";

import { useEffect, useState } from "react";
import { CalendarDays, TrendingDown, TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/utils/currency";

interface BudgetHeroProps {
  expectedIncome: number;
  receivedIncome: number;
  pendingIncome: number;
  balance: number;
  availableNow: number;
  selectedMonth: string;
}

function getMonthRunway(selectedMonth: string) {
  const [year, monthNumber] = selectedMonth.split("-").map(Number);
  const totalDays = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const today = new Date();
  const currentMonth = `${today.getFullYear()}-${String(
    today.getMonth() + 1,
  ).padStart(2, "0")}`;

  let elapsedDays = today.getDate();
  let stateLabel = "Mes en curso";

  if (selectedMonth < currentMonth) {
    elapsedDays = totalDays;
    stateLabel = "Mes cerrado";
  }

  if (selectedMonth > currentMonth) {
    elapsedDays = 0;
    stateLabel = "Mes por iniciar";
  }

  const progress = totalDays > 0 ? (elapsedDays / totalDays) * 100 : 0;

  return {
    elapsedDays,
    totalDays,
    stateLabel,
    progress: Math.min(100, Math.max(0, progress)),
  };
}

export function BudgetHero({
  balance,
  availableNow,
  expectedIncome,
  receivedIncome,
  pendingIncome,
  selectedMonth,
}: BudgetHeroProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("dashboardStatsVisible");
    if (saved !== null) {
      setIsVisible(saved === "true");
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "dashboardStatsVisible") {
        setIsVisible(e.newValue === "true");
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const formatMoney = (amount: number) => {
    if (!isVisible) return "****";
    return formatCurrency(amount, 0);
  };

  const runway = getMonthRunway(selectedMonth);
  const incomeProgress =
    expectedIncome > 0
      ? Math.min(100, (receivedIncome / expectedIncome) * 100)
      : 0;
  const balanceStr = formatMoney(balance);
  const [balanceWhole, balanceCents] = balanceStr.includes(".")
    ? balanceStr.split(".")
    : [balanceStr, "00"];
  const isPositiveBalance = balance >= 0;

  return (
    <section className="overflow-hidden">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] lg:items-stretch">
        <div className="flex flex-col gap-5">
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-sm text-base-content/50">
                Saldo proyectado
              </p>
              <h1 className="font-(family-name:--font-headline) text-5xl font-bold leading-none tracking-tighter text-base-content sm:text-6xl lg:text-7xl">
                {balanceWhole}
                <span className="text-base-content/35">.{balanceCents}</span>
              </h1>
            </div>

            <div className="flex flex-wrap gap-3">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                  isPositiveBalance
                    ? "bg-secondary/10 text-secondary"
                    : "bg-error/10 text-error"
                }`}
              >
                {isPositiveBalance ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {isPositiveBalance
                  ? "Superávit proyectado"
                  : "Déficit proyectado"}
              </span>
              <span className="rounded-full bg-base-300 px-3 py-1 text-xs text-base-content/55">
                Disponible ahora: {formatMoney(availableNow)}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-base-300 p-5 sm:p-6">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-base-content/40">
                Avance del mes
              </p>
              <h2 className="mt-1 font-(family-name:--font-headline) text-2xl font-bold tracking-tight">
                {runway.elapsedDays === 0
                  ? "Listo para planear"
                  : `Día ${runway.elapsedDays} de ${runway.totalDays}`}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
              <CalendarDays className="h-3.5 w-3.5" />
              {runway.stateLabel}
            </span>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-bold uppercase tracking-widest text-base-content/40">
                  Ingreso recibido
                </p>
                <p className="text-xs font-bold text-success">
                  {Math.round(incomeProgress)}%
                </p>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-base-100">
                <div
                  className="h-full rounded-full bg-success transition-all"
                  style={{ width: `${incomeProgress}%` }}
                />
              </div>
              <p className="text-sm text-base-content/65">
                Has registrado{" "}
                <span className="font-bold text-base-content">
                  {formatMoney(receivedIncome)}
                </span>{" "}
                de{" "}
                <span className="font-bold text-base-content">
                  {formatMoney(expectedIncome)}
                </span>{" "}
                esperados.
              </p>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-base-200 p-4">
                <dt className="text-xs uppercase tracking-widest text-base-content/40">
                  Pendiente
                </dt>
                <dd className="mt-1 font-(family-name:--font-headline) text-2xl font-bold text-warning tabular-nums">
                  {formatMoney(pendingIncome)}
                </dd>
              </div>
              <div className="rounded-2xl bg-base-200 p-4">
                <dt className="text-xs uppercase tracking-widest text-base-content/40">
                  Disponible
                </dt>
                <dd className="mt-1 font-(family-name:--font-headline) text-2xl font-bold text-secondary tabular-nums">
                  {formatMoney(availableNow)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
