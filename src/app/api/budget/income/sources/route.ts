import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createIncomeSource, getIncomeSources } from '@/lib/api/budget';
import { createIncomeSourceSchema } from '@/lib/validations/budget.schemas';

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const incomeSources = await getIncomeSources(user.id);
    return NextResponse.json({ data: incomeSources });
  } catch (err) {
    console.error('[API Error]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();

    try {
      const validated = await createIncomeSourceSchema.validate(body, {
        abortEarly: false,
      });
      const incomeSource = await createIncomeSource(user.id, validated);
      return NextResponse.json({ data: incomeSource }, { status: 201 });
    } catch (validationError: unknown) {
      const errorMessage =
        validationError instanceof Error
          ? validationError.message
          : 'Validation error';
      return NextResponse.json({ error: errorMessage }, { status: 422 });
    }
  } catch (err) {
    console.error('[API Error]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
