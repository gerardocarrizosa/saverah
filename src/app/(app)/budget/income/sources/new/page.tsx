import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { IncomeSourceForm } from '@/components/budget/IncomeSourceForm';

export default async function NewIncomeSourcePage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <main>
      <IncomeSourceForm />
    </main>
  );
}
