import { TrendingUp } from "lucide-react";
import Link from "next/link";

export function RegisterIncomeButton() {
  return (
    <Link
      href="/budget/income/new"
      className="btn btn-sm rounded-full border-0 bg-secondary/10 text-secondary hover:bg-secondary/20"
    >
      <TrendingUp className="h-4 w-4" />
      Registrar ingreso
    </Link>
  );
}
