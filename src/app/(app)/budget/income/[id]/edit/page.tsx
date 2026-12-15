import { createSupabaseServerClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { EditIncomeForm } from '@/components/budget/EditIncomeForm';
import { getIncomeById, getIncomeSources } from '@/lib/api/budget';

interface EditIncomePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditIncomePage({ params }: EditIncomePageProps) {
  const { id } = await params;
  
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const [income, incomeSources] = await Promise.all([
    getIncomeById(user.id, id),
    getIncomeSources(user.id),
  ]);

  if (!income) {
    notFound();
  }

  return (
    <main className="space-y-10">
      <EditIncomeForm income={income} incomeSources={incomeSources} />
    </main>
  );
}
