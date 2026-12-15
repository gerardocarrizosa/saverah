import { redirect } from "next/navigation";

interface ExpensesPageProps {
  searchParams?: Promise<{ month?: string }>;
}

export default async function ExpensesPage({
  searchParams,
}: ExpensesPageProps) {
  const resolvedSearchParams = await searchParams;
  const month = resolvedSearchParams?.month;
  const query = month ? `?${new URLSearchParams({ month }).toString()}` : "";

  redirect(`/expenses${query}`);
}
