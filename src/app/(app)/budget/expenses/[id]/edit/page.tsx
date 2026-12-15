import { redirect } from 'next/navigation';

interface EditExpensePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditExpensePage({ params }: EditExpensePageProps) {
  const { id } = await params;

  redirect(`/expenses/${id}/edit`);
}
