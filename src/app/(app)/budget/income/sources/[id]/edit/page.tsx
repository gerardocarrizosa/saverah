import { notFound, redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getIncomeSourceById } from '@/lib/api/budget';
import { IncomeSourceForm } from '@/components/budget/IncomeSourceForm';

interface EditIncomeSourcePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditIncomeSourcePage({
  params,
}: EditIncomeSourcePageProps) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const incomeSource = await getIncomeSourceById(user.id, id);

  if (!incomeSource) {
    notFound();
  }

  return (
    <main>
      <IncomeSourceForm incomeSource={incomeSource} />
    </main>
  );
}
