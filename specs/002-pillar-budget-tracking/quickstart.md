# Quickstart: Pillar Budget Tracking Validation

This guide validates the feature end-to-end after implementation. It assumes the app follows the contracts in `contracts/` and the model in `data-model.md`.

## Prerequisites

- Supabase project configured in `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Database migrations applied, including `budget_pillar_allocations`, `budget_categories`, and `expenses.category_id` from `supabase/migrations/006_add_pillar_budget_allocations.sql`.
- A test user account exists and can sign in.
- Dependencies installed with npm.

## Setup Commands

```bash
npm install
npm run lint
npm run dev
```

Open the local app at the configured `NEXT_PUBLIC_APP_URL`, usually `http://localhost:3000`.

## Scenario 1: Save a valid persistent allocation

1. Sign in as the test user.
2. Go to `/budget?month=2026-12`.
3. Open the pillar allocation editor with `Configurar pilares`.
4. Enter:
   - `Gastos necesarios`: `50`
   - `Inversiones`: `15`
   - `Ahorros`: `20`
   - `Ocio`: `15`
5. Save with `Guardar asignación`.
6. Leave the budget page and return to `/budget?month=2026-12`.

Expected outcome:

- The same four percentages are displayed in the allocation editor.
- `GET /api/budget/pillar-allocations` returns the saved allocation.
- Other months display the same allocation and recalculate targets from their own monthly income.

## Scenario 2: Reject invalid allocation totals

1. Go to `/budget?month=2027-01`.
2. Enter percentages that total `90`, such as `40`, `20`, `20`, `10`.
3. Attempt to save.

Expected outcome:

- The form prevents saving.
- The user sees Spanish validation: `El total de los porcentajes debe ser exactamente 100%.`
- `GET /api/budget/pillar-allocations` still returns the previous valid allocation, or `data: null` if no valid allocation existed.

## Scenario 3: Confirm allocation persists across months

1. Save a valid allocation for `/budget?month=2026-12`.
2. Navigate to `/budget?month=2027-01`.
3. Return to both months using the month navigation.

Expected outcome:

- Both months show the same saved allocation.
- Updating the allocation from January updates the same allocation shown for December after the page data is refreshed.
- API responses are not scoped by the `month` query parameter for allocation persistence.

## Scenario 4: Verify the category catalog selector

1. Go to the new expense page, such as `/budget/expenses/new`.
2. Open the category selector.
3. Inspect category groups and labels.
4. Optionally call `GET /api/budget/categories` in the browser or API client.

Expected outcome:

- Active global/default categories from `budget_categories` are available.
- Category names are displayed in Spanish.
- Categories are grouped or clearly identified by the Spanish pillar labels:
  - `Gastos necesarios`
  - `Inversiones`
  - `Ahorros`
  - `Ocio`
- The selector value uses the category row `id`, not the display label or slug.
- `GET /api/budget/categories` returns `{ data: { pillars, categories } }`.

## Scenario 5: Track spending by pillar and category

1. Ensure the December 2026 allocation from Scenario 1 exists.
2. Record income in December 2026 totaling `50000`.
3. Create these December 2026 expenses using category selections from the database-backed selector:
   - `Supermercado` / `groceries`: `8200`
   - `Vivienda` / `housing`: `14200`
   - `Restaurantes y comidas` / `restaurants-dining`: `1850`
   - `Inversiones` / `investments`: `2500`
4. Go to `/budget?month=2026-12`.
5. Call `GET /api/budget/summary?month=2026-12` for the full category payload.

Expected outcome:

- Total income is `50000`.
- Total expenses are `26750`.
- `Gastos necesarios` target is `25000` and actual is `22400`.
- `Ocio` target is `7500` and actual includes `1850`.
- `Inversiones` target is `7500` and actual includes `2500`.
- The summary API returns category totals inside their parent pillar and in the top-level `categories` list using `category_id`.

## Scenario 6: Show target unavailable when income is missing

1. Save a valid allocation for a month with no income.
2. Record one expense in that month with a valid category.
3. Open the budget summary for that month.

Expected outcome:

- Saved percentages are visible.
- Spending totals by category and pillar are visible.
- Monetary target fields are unavailable or shown with Spanish copy explaining income is needed.
- The API returns `target_amount`, `remaining_amount`, and `target_usage_percentage` as `null` for pillar summaries.

## Scenario 7: Migrate legacy expenses without category IDs

1. Use existing data or seed an expense with legacy `category` text and `category_id` set to `null`.
2. Go to `/budget/expenses/category-migration`.
3. Optionally filter by month using `/budget/expenses/category-migration?month=2026-12`.
4. Review the legacy category text and any suggested category.
5. Select a catalog category and save with `Guardar gastos seleccionados`.

Expected outcome:

- The migration page displays the original legacy category text.
- The UI suggests a category ID when the legacy text matches a known alias or category label.
- Saving updates the selected expense rows with `category_id`.
- If the selected expense belongs to an installment group, related installments are migrated together.
- After migration, the expense appears in normal expense and summary views with the joined category object.
- The expense amount, date, notes, and installment metadata remain intact.

## Scenario 8: API authorization and validation checks

Use a browser session or API client with the authenticated session cookie.

1. Call `GET /api/budget/summary?month=invalid`.
2. Call `PUT /api/budget/pillar-allocations` with percentages totaling more than `100`.
3. Call `POST /api/budget/expenses` with an invalid or inaccessible `category_id`.
4. Call `POST /api/budget/expenses/category-migration` with an empty `mappings` array.

Expected outcome:

- Invalid month returns `422` with `El mes debe tener formato YYYY-MM`.
- Invalid allocation returns `422` with Spanish validation errors.
- Invalid or inaccessible category ID returns `422` with `Selecciona una categoría válida` or a structured Spanish validation error.
- Empty migration mappings return `422` with `Selecciona al menos una categoría para migrar`.
- Without authentication, these budget API routes return `401`.

## Performance Check

For a user with up to 1,000 categorized expenses in one month:

1. Open `/budget?month=<busy-month>`.
2. Confirm the page renders the monthly summary in under 2 seconds in a normal local or staging environment.
3. Confirm server summary code filters by `user_id` and selected month before grouping expenses by category and pillar.

Expected outcome:

- The summary remains responsive.
- Independent income, expense, limit, and allocation queries run in parallel.
