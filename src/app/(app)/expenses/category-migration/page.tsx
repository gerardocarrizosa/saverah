import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  getExpenseCategoryMigrationPreview,
  isMonthFormatError,
} from '@/lib/api/budget';
import { ExpenseCategoryMigrationClient } from '@/components/budget/ExpenseCategoryMigrationClient';

export const metadata = {
  title: 'Migración de categorías | Saverah',
};

interface ExpenseCategoryMigrationPageProps {
  searchParams?: Promise<{ month?: string }>;
}

export default async function ExpenseCategoryMigrationPage({
  searchParams,
}: ExpenseCategoryMigrationPageProps) {
  const resolvedSearchParams = await searchParams;
  const selectedMonth = resolvedSearchParams?.month;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  let preview: Awaited<ReturnType<typeof getExpenseCategoryMigrationPreview>>;
  let monthContext = selectedMonth;

  try {
    preview = await getExpenseCategoryMigrationPreview(user.id, selectedMonth);
  } catch (error) {
    if (!isMonthFormatError(error)) throw error;
    monthContext = undefined;
    preview = await getExpenseCategoryMigrationPreview(user.id);
  }

  return (
    <main className="space-y-10">
      <Link
        href={monthContext ? `/budget?month=${monthContext}` : '/budget'}
        className="inline-flex items-center gap-2 text-sm text-base-content/60 transition-colors hover:text-base-content"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a presupuesto
      </Link>

      <section className="space-y-3">
        <span className="font-(family-name:--font-body) text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-accent">
          Herramienta de migración
        </span>
        <div className="max-w-3xl space-y-3">
          <h1 className="font-(family-name:--font-headline) text-4xl font-extrabold tracking-tight text-base-content">
            Migración de categorías
          </h1>
          <p className="text-base-content/60">
            Revisa las categorías anteriores de tus gastos y asígnalas a las
            nuevas categorías globales antes de guardar el cambio permanente.
          </p>
        </div>
      </section>

      <ExpenseCategoryMigrationClient
        key={monthContext ?? 'all'}
        initialPreview={preview}
        selectedMonth={monthContext}
      />
    </main>
  );
}
