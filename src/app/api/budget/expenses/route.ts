import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getExpenses,
  createExpense,
  isMonthFormatError,
} from "@/lib/api/budget";
import { createExpenseSchema } from "@/lib/validations/budget.schemas";
import { ValidationError } from "yup";

function formatValidationError(error: unknown): string[] {
  if (error instanceof ValidationError) {
    return error.errors.length ? error.errors : ["Datos inválidos"];
  }

  return [error instanceof Error ? error.message : "Datos inválidos"];
}

export async function GET(req: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const month = req.nextUrl.searchParams.get("month") || undefined;
    const expenses = await getExpenses(user.id, month);
    return NextResponse.json({ data: expenses });
  } catch (err) {
    if (isMonthFormatError(err)) {
      return NextResponse.json(
        { error: "El mes debe tener formato YYYY-MM" },
        { status: 422 },
      );
    }

    console.error("[API Error]", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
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
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    try {
      const validated = await createExpenseSchema.validate(body, {
        abortEarly: false,
      });

      const expense = await createExpense(user.id, validated);
      return NextResponse.json({ data: expense }, { status: 201 });
    } catch (validationError: unknown) {
      return NextResponse.json(
        { error: formatValidationError(validationError) },
        { status: 422 },
      );
    }
  } catch (err) {
    console.error("[API Error]", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
