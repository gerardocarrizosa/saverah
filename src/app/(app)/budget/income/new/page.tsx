import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getIncomeSources } from '@/lib/api/budget';
import { NewIncomeForm } from '@/components/budget/NewIncomeForm';

export default async function NewIncomePage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const incomeSources = await getIncomeSources(user.id);

  return (
    <main>
      <NewIncomeForm incomeSources={incomeSources} />
    </main>
  );
}
