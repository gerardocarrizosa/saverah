import Link from "next/link";

type ManageIncomeButtonProps = {
  month?: string;
};

export function ManageIncomeButton({ month }: ManageIncomeButtonProps) {
  const href = month ? `/budget/income?month=${month}` : "/budget/income";

  return (
    <Link
      href={href}
      className="btn btn-sm rounded-full border-0 bg-base-300 text-base-content/70 hover:bg-base-300 hover:text-base-content"
    >
      Gestionar ingresos
    </Link>
  );
}
