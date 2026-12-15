import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { normalizeSelectedMonth } from "@/lib/utils/budgetPillars";

type MonthNavigationVariant = "primary" | "success" | "accent";
type InactiveBackground = "base-200" | "base-300";

interface MonthNavigationProps {
  selectedMonth: string;
  basePath: string;
  variant?: MonthNavigationVariant;
  inactiveBackground?: InactiveBackground;
  className?: string;
  ariaLabel?: string;
}

const activeLinkClasses: Record<MonthNavigationVariant, string> = {
  primary: "bg-primary/10 text-primary hover:bg-primary/20",
  success: "bg-success/10 text-success hover:bg-success/20",
  accent: "bg-accent/10 text-accent hover:bg-accent/20",
};

const inactiveBackgroundClasses: Record<InactiveBackground, string> = {
  "base-200": "bg-base-200 hover:bg-base-300",
  "base-300": "bg-base-300",
};

function toMonthParam(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function buildMonthHref(basePath: string, month: string): string {
  return `${basePath}?${new URLSearchParams([["month", month]]).toString()}`;
}

export function MonthNavigation({
  selectedMonth,
  basePath,
  variant = "primary",
  inactiveBackground = "base-300",
  className,
  ariaLabel = "Navegación por mes",
}: MonthNavigationProps) {
  const [year, monthNumber] = selectedMonth.split("-").map(Number);
  const previousMonthDate = new Date(Date.UTC(year, monthNumber - 2, 1));
  const nextMonthDate = new Date(Date.UTC(year, monthNumber, 1));
  const previousMonth = toMonthParam(previousMonthDate);
  const nextMonth = toMonthParam(nextMonthDate);
  const currentMonth = normalizeSelectedMonth();
  const inactiveLinkClasses = `inline-flex items-center justify-center gap-1 rounded-full ${inactiveBackgroundClasses[inactiveBackground]} px-3 py-2 text-xs font-bold text-base-content/60 transition-colors hover:text-base-content`;

  return (
    <nav
      aria-label={ariaLabel}
      className={`${className ? `${className} ` : ""}flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`}
    >
      <div className="grid grid-cols-3 gap-2 sm:flex">
        <Link
          href={buildMonthHref(basePath, previousMonth)}
          className={inactiveLinkClasses}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Anterior
        </Link>
        <Link
          href={buildMonthHref(basePath, currentMonth)}
          className={`inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-bold transition-colors ${activeLinkClasses[variant]}`}
        >
          Actual
        </Link>
        <Link
          href={buildMonthHref(basePath, nextMonth)}
          className={inactiveLinkClasses}
        >
          Siguiente
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </nav>
  );
}
