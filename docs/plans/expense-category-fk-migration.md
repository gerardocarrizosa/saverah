# Expense Category FK Migration Plan

## Goal

Replace the current hybrid expense category model with a real database-backed category relationship.

The target model is:

- `expenses.category_id` is the only category reference stored on expenses.
- `expenses.category` must not exist in the target schema.
- `expenses.category_slug` must not exist in the target schema.
- Global/default categories are seeded into a database table.
- Future user-created custom categories use the same table.
- Existing expenses are migrated so every expense points to a valid category row.

This plan intentionally does **not** implement the change yet. It describes the required migration and code updates.

## Key Decisions

### Category table name

Use `budget_categories` instead of a generic `categories` table because categories belong to the budget/expense domain.

### Category display/name model

Store both Spanish and English category display names in the database:

```sql
spanish_name TEXT NOT NULL
english_name TEXT NOT NULL
```

Use:

- `spanish_name` for user-facing Spanish UI labels.
- `english_name` for internal/admin/reporting contexts where English category names are useful.

Do **not** use a generic `name` column for global categories because it would make localization ambiguous.

### Expense category column

Use:

```sql
category_id UUID NOT NULL REFERENCES budget_categories(id)
```

Do **not** keep or add:

```sql
category TEXT
category_slug TEXT
```

### Migration file to update

Update the existing migration:

```txt
supabase/migrations/006_add_pillar_budget_allocations.sql
```

This migration currently adds `expenses.category_slug`. That should be replaced with category table creation, default category seeding, and the `expenses.category_id` FK migration.

Because `006_add_pillar_budget_allocations.sql` is still part of the active local work, prefer updating it before it is applied anywhere permanently. If this migration has already been applied to a shared/remote database, create a new corrective migration instead of rewriting history.

## Target Database Shape

### `budget_categories`

Proposed table:

```sql
CREATE TABLE IF NOT EXISTS budget_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  spanish_name TEXT NOT NULL,
  english_name TEXT NOT NULL,
  pillar TEXT NOT NULL CHECK (pillar IN ('necessary', 'investments', 'savings', 'leisure')),
  color TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,

  CONSTRAINT budget_categories_ownership_check CHECK (
    (is_default = true AND user_id IS NULL)
    OR
    (is_default = false AND user_id IS NOT NULL)
  )
);
```

Ownership rules:

- Default/global categories:
  - `user_id IS NULL`
  - `is_default = true`
- Custom user categories:
  - `user_id IS NOT NULL`
  - `is_default = false`

Recommended indexes:

```sql
CREATE UNIQUE INDEX IF NOT EXISTS budget_categories_default_slug_unique
  ON budget_categories(slug)
  WHERE user_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS budget_categories_user_slug_unique
  ON budget_categories(user_id, slug)
  WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_budget_categories_user_id
  ON budget_categories(user_id);

CREATE INDEX IF NOT EXISTS idx_budget_categories_pillar
  ON budget_categories(pillar);
```

### `expenses`

Target category field:

```sql
ALTER TABLE expenses
  ADD COLUMN category_id UUID;
```

After backfill:

```sql
ALTER TABLE expenses
  ALTER COLUMN category_id SET NOT NULL;

ALTER TABLE expenses
  ADD CONSTRAINT expenses_category_id_fkey
  FOREIGN KEY (category_id)
  REFERENCES budget_categories(id)
  ON DELETE RESTRICT;
```

Recommended indexes:

```sql
CREATE INDEX IF NOT EXISTS idx_expenses_category_id
  ON expenses(category_id);

CREATE INDEX IF NOT EXISTS idx_expenses_user_spent_at_category_id
  ON expenses(user_id, spent_at, category_id);
```

Remove old category fields from the target migration/schema:

```sql
ALTER TABLE expenses
  DROP COLUMN IF EXISTS category_slug,
  DROP COLUMN IF EXISTS category;
```

Important: only drop old columns after all existing rows have been backfilled into `category_id`.

## Default Category Seed Data

Seed the global categories from the current default catalog in `src/config/constants.ts`, including both Spanish and English names.

Initial global categories:

| slug | spanish_name | english_name | pillar |
| --- | --- | --- | --- |
| `housing` | `Vivienda` | `Housing` | `necessary` |
| `utilities` | `Servicios públicos` | `Utilities` | `necessary` |
| `internet-phone` | `Internet y teléfono` | `Internet & Phone` | `necessary` |
| `groceries` | `Supermercado` | `Groceries` | `necessary` |
| `transportation` | `Transporte` | `Transportation` | `necessary` |
| `healthcare` | `Salud` | `Healthcare` | `necessary` |
| `insurance` | `Seguros` | `Insurance` | `necessary` |
| `debt-obligations` | `Obligaciones de deuda` | `Debt Obligations` | `necessary` |
| `household` | `Hogar` | `Household` | `necessary` |
| `personal-care` | `Cuidado personal` | `Personal Care` | `necessary` |
| `family-obligations` | `Obligaciones familiares` | `Family Obligations` | `necessary` |
| `taxes` | `Impuestos` | `Taxes` | `necessary` |
| `education` | `Educación` | `Education` | `necessary` |
| `pets` | `Mascotas` | `Pets` | `necessary` |
| `banking-fees` | `Bancos y comisiones` | `Banking & Fees` | `necessary` |
| `emergency-repairs` | `Emergencias y reparaciones` | `Emergency / Repairs` | `necessary` |
| `investments` | `Inversiones` | `Investments` | `investments` |
| `retirement` | `Retiro` | `Retirement` | `investments` |
| `emergency-fund` | `Fondo de emergencia` | `Emergency Fund` | `savings` |
| `savings-goals` | `Metas de ahorro` | `Savings Goals` | `savings` |
| `extra-debt-payments` | `Pagos extra de deuda` | `Extra Debt Payments` | `savings` |
| `restaurants-dining` | `Restaurantes y comidas` | `Restaurants & Dining` | `leisure` |
| `entertainment` | `Entretenimiento` | `Entertainment` | `leisure` |
| `subscriptions` | `Suscripciones` | `Subscriptions` | `leisure` |
| `shopping` | `Compras` | `Shopping` | `leisure` |
| `hobbies` | `Pasatiempos` | `Hobbies` | `leisure` |
| `travel-vacations` | `Viajes y vacaciones` | `Travel & Vacations` | `leisure` |
| `fitness-wellness` | `Fitness y bienestar` | `Fitness & Wellness` | `leisure` |
| `personal-development` | `Desarrollo personal` | `Personal Development` | `leisure` |
| `social-activities` | `Actividades sociales` | `Social Activities` | `leisure` |
| `miscellaneous` | `Misceláneos` | `Miscellaneous` | `leisure` |
| `gifts` | `Regalos` | `Gifts` | `leisure` |
| `donations` | `Donaciones` | `Donations` | `leisure` |
| `beauty-self-care` | `Belleza y autocuidado` | `Beauty & Self-care` | `leisure` |
| `gaming` | `Videojuegos` | `Gaming` | `leisure` |
| `alcohol-nightlife` | `Alcohol y vida nocturna` | `Alcohol & Nightlife` | `leisure` |

## Migration Strategy

### 1. Create `budget_categories`

In `006_add_pillar_budget_allocations.sql`, create the category table before altering `expenses`.

Also add:

- unique partial index for global slugs
- unique partial index for per-user custom slugs
- RLS policies
- `updated_at` trigger support, reusing the existing `set_updated_at()` function in the migration

### 2. Seed global categories

Insert all default categories with:

```sql
user_id = NULL
is_default = true
```

Use `ON CONFLICT DO NOTHING` or a conflict target compatible with the partial unique index.

### 3. Add nullable `expenses.category_id`

Add the FK column as nullable first so rows can be backfilled safely.

```sql
ALTER TABLE expenses
  ADD COLUMN IF NOT EXISTS category_id UUID;
```

### 4. Backfill from existing data

For existing databases that still have `expenses.category` and/or `expenses.category_slug`, map old values into `category_id` before dropping the old columns.

Backfill order:

1. If `category_slug` exists and matches a global category slug, use that category.
2. If free-text `category` matches a known legacy Spanish alias, map it to the intended global category.
3. If free-text `category` matches a known Spanish display name from the old constants, map it to the intended global category.
4. If no global match exists, create a custom category for that user and assign the expense to it.

Known legacy Spanish aliases from the current code:

| legacy text | target slug |
| --- | --- |
| `vivienda` | `housing` |
| `despensa` | `groceries` |
| `alimentación` | `restaurants-dining` |
| `alimentacion` | `restaurants-dining` |
| `transporte` | `transportation` |
| `servicios` | `utilities` |
| `salud` | `healthcare` |
| `educación` | `education` |
| `educacion` | `education` |
| `entretenimiento` | `entertainment` |
| `ahorro` | `savings-goals` |
| `otros` | `miscellaneous` |

For custom categories generated from legacy free text:

- `user_id`: expense owner
- `spanish_name`: preserve the existing category text so legacy user data is not lost
- `english_name`: use the same existing category text as a temporary fallback unless product defines a translation workflow
- `slug`: generated from the text plus a short hash to avoid collisions
- `pillar`: default to `leisure` unless a better mapping is known
- `color`: neutral fallback color, for example `#64748b`
- `is_default`: `false`

### 5. Validate complete backfill

Before enforcing constraints, fail the migration if any expense is still unmapped:

```sql
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM expenses WHERE category_id IS NULL) THEN
    RAISE EXCEPTION 'Some expenses could not be mapped to budget_categories.category_id';
  END IF;
END $$;
```

### 6. Add FK and NOT NULL

After every row has `category_id`:

```sql
ALTER TABLE expenses
  ADD CONSTRAINT expenses_category_id_fkey
  FOREIGN KEY (category_id)
  REFERENCES budget_categories(id)
  ON DELETE RESTRICT;

ALTER TABLE expenses
  ALTER COLUMN category_id SET NOT NULL;
```

### 7. Drop old category fields

Remove the old text/slug fields from the final schema:

```sql
ALTER TABLE expenses
  DROP COLUMN IF EXISTS category_slug,
  DROP COLUMN IF EXISTS category;
```

Also remove old indexes that reference them:

```sql
DROP INDEX IF EXISTS idx_expenses_category;
DROP INDEX IF EXISTS idx_expenses_user_spent_at_category_slug;
```

### 8. RLS policies for categories

`budget_categories` RLS should allow:

- all authenticated users to read global categories
- users to read their own custom categories
- users to create/update/delete only their own custom categories
- users should not be able to modify global/default categories

Suggested policies:

```sql
ALTER TABLE budget_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read default and own budget categories"
  ON budget_categories
  FOR SELECT
  USING (user_id IS NULL OR auth.uid() = user_id);

CREATE POLICY "Users can create own custom budget categories"
  ON budget_categories
  FOR INSERT
  WITH CHECK (auth.uid() = user_id AND is_default = false);

CREATE POLICY "Users can update own custom budget categories"
  ON budget_categories
  FOR UPDATE
  USING (auth.uid() = user_id AND is_default = false)
  WITH CHECK (auth.uid() = user_id AND is_default = false);

CREATE POLICY "Users can delete own custom budget categories"
  ON budget_categories
  FOR DELETE
  USING (auth.uid() = user_id AND is_default = false);
```

## Application Code Updates Required Later

Do not implement these until the migration plan is approved.

### Types

Update:

- `src/types/budget.types.ts`
- `src/types/supabase.ts`

Expected changes:

- `Expense.category` removed or replaced by a joined category object.
- `Expense.category_slug` removed.
- Add `Expense.category_id`.
- Add `BudgetCategory` shape matching the DB table:

```ts
export type BudgetCategory = {
  id: string;
  user_id: string | null;
  slug: string;
  spanish_name: string;
  english_name: string;
  pillar: BudgetPillarSlug;
  color: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};
```

### Validation

Update `src/lib/validations/budget.schemas.ts`:

- replace `category_slug` validation with `category_id` validation
- validate UUID format for `category_id`
- keep server-side ownership validation in API/data-access code, not only Yup

### API/data layer

Update `src/lib/api/budget.ts`:

- `getExpenses()` should select category data through `category_id`.
- `createExpense()` should accept `category_id` and verify the category is either global or owned by the user.
- `updateExpense()` should update `category_id` only after the same ownership/global validation.
- `getBudgetSummary()` should group expenses by category ID/category row, not by text or slug.
- `getBudgetCategoryCatalog()` should query `budget_categories` instead of returning only constants.

### API route contracts

Update budget expense API contracts to accept:

```json
{
  "category_id": "uuid"
}
```

instead of:

```json
{
  "category_slug": "groceries"
}
```

### UI/forms

Update:

- `src/components/budget/ExpenseForm.tsx`
- `src/components/budget/EditExpenseForm.tsx`
- `src/app/(app)/budget/expenses/new/page.tsx`
- any category selector components

Expected UI behavior:

- selectors use category `id` as the form value
- category label shown to users remains Spanish where product copy requires Spanish
- category data is loaded from `/api/budget/categories`
- custom user categories can be added later through a separate UI/API flow

### Installments

Update `src/lib/utils/installments.ts`:

- generated installment rows should include `category_id`
- remove `category` and `category_slug` from generated expense drafts

### Budget limits follow-up

`budget_limits` currently stores category as text. This should also move to `category_id` to avoid reintroducing category mismatch risk.

Recommended follow-up:

- add `budget_limits.category_id`
- backfill from category text
- add FK to `budget_categories(id)`
- make unique constraint `(user_id, category_id)`
- drop old `budget_limits.category`

This can happen in the same implementation if scope allows, but it is not strictly required to complete the expense FK migration.

## Verification Plan

### Database verification

- Apply migrations on a fresh local database.
- Apply migrations on a local database with existing legacy expenses.
- Confirm `budget_categories` contains all global default categories.
- Confirm every expense has a non-null `category_id`.
- Confirm `expenses.category` does not exist.
- Confirm `expenses.category_slug` does not exist.
- Confirm FK blocks deleting categories that are used by expenses.
- Confirm RLS allows reading global categories while preventing users from modifying them.
- Confirm users can create/read/update/delete only their own custom categories.

### Application verification

- Create a single expense with a global category.
- Create installment expenses with a global category.
- Edit an expense and change its category.
- Load expenses list and verify category labels render correctly.
- Load budget summary and verify category and pillar totals are correct.
- Verify custom/legacy categories do not expose another user's data.

### Regression checks

- Run lint/type checks.
- Run build if available.
- Exercise `/api/budget/categories`, `/api/budget/expenses`, and `/api/budget/summary`.

## Out of Scope For This Plan

- Implementing the migration.
- Updating code files.
- Adding custom category management UI.
- Renaming existing Spanish UI copy to English.
- Dropping or changing reminder categories.
