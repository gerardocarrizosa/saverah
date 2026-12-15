import { redirect } from 'next/navigation';

interface ExpenseCategoryMigrationPageProps {
  searchParams?: Promise<{ month?: string }>;
}

export default async function ExpenseCategoryMigrationPage({
  searchParams,
}: ExpenseCategoryMigrationPageProps) {
  const resolvedSearchParams = await searchParams;
  const month = resolvedSearchParams?.month;
  const query = month ? `?${new URLSearchParams({ month }).toString()}` : '';

  redirect(`/expenses/category-migration${query}`);
}
