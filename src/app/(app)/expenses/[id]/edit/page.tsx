import { createSupabaseServerClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { EditExpenseForm } from '@/components/budget/EditExpenseForm';
import { getExpense } from '@/lib/api/budget';

interface EditExpensePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditExpensePage({ params }: EditExpensePageProps) {
  const { id } = await params;
  
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const expense = await getExpense(user.id, id);

  if (!expense) {
    notFound();
  }

  return (
    <main className="space-y-10">
      <EditExpenseForm expense={expense} />
    </main>
  );
}
