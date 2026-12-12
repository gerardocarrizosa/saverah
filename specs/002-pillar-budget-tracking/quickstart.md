# Quickstart: Pillar Budget Tracking Validation

This guide validates the feature end-to-end after implementation. It assumes the app follows the contracts in `contracts/` and the model in `data-model.md`.

## Prerequisites

- Supabase project configured in `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Database migrations applied, including the new migration for `budget_pillar_allocations` and optional `expenses.category_slug`.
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
3. Open the pillar allocation editor.
4. Enter:
   - `Gastos necesarios`: `50`
   - `Inversiones`: `15`
   - `Ahorros`: `20`
   - `Ocio`: `15`
5. Save with `Guardar asignación`.
6. Leave the budget page and return to `/budget?month=2026-12`.

Expected outcome:

- The same four percentages are displayed.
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
- Updating the allocation from January updates the same allocation shown for December.
- API responses are not scoped by the `month` query parameter for allocation persistence.

## Scenario 4: Verify the complete default category catalog

1. Go to the new expense page, such as `/budget/expenses/new`.
2. Open the category selector.
3. Inspect category groups and labels.

Expected outcome:

- Every category from `data-model.md` appears once.
- Category names are displayed in Spanish.
- Categories are grouped or clearly identified by the Spanish pillar labels:
  - `Gastos necesarios`
  - `Inversiones`
  - `Ahorros`
  - `Ocio`
- The selector value uses the canonical category slug, not the display label.

## Scenario 5: Track spending by pillar and category

1. Ensure the December 2026 allocation from Scenario 1 exists.
2. Record income in December 2026 totaling `50000`.
3. Create these December 2026 expenses:
   - `Supermercado` / `groceries`: `8200`
   - `Vivienda` / `housing`: `14200`
   - `Restaurantes y comidas` / `restaurants-dining`: `1850`
   - `Inversiones` / `investments`: `2500`
4. Go to `/budget?month=2026-12`.

Expected outcome:

- Total income is `50000`.
- Total expenses are `26750`.
- `Gastos necesarios` target is `25000` and actual is `22400`.
- `Ocio` target is `7500` and actual includes `1850`.
- `Inversiones` target is `7500` and actual includes `2500`.
- Category totals appear beneath or within their parent pillar.

## Scenario 6: Show target unavailable when income is missing

1. Save a valid allocation for a month with no income.
2. Record one expense in that month.
3. Open the budget summary for that month.

Expected outcome:

- Saved percentages are visible.
- Spending totals by category and pillar are visible.
- Monetary target fields are unavailable or shown with Spanish copy explaining income is needed.
- The API returns `target_amount`, `remaining_amount`, and `target_usage_percentage` as `null` for pillar summaries.

## Scenario 7: Preserve outside-catalog historical categories

1. Use existing data or seed an expense with a category text that is not in the default catalog and with no `category_slug`.
2. Open the expense list and the monthly budget summary for that expense month.
3. Edit the expense and reclassify it to `Misceláneos` / `miscellaneous`.

Expected outcome:

- Before reclassification, the expense remains visible with its original category text.
- The UI indicates in Spanish that the category is outside the default catalog.
- After reclassification, the expense contributes to the `Ocio` pillar under `Misceláneos`.
- The expense amount, date, notes, and installment metadata remain intact.

## Scenario 8: API authorization and validation checks

Use a browser session or API client with the authenticated session cookie.

1. Call `GET /api/budget/summary?month=invalid`.
2. Call `PUT /api/budget/pillar-allocations` with percentages totaling more than `100`.
3. Call `POST /api/budget/expenses` with an unknown `category_slug`.

Expected outcome:

- Invalid month returns `422` with `El mes debe tener formato YYYY-MM`.
- Invalid allocation returns `422` with Spanish validation errors.
- Unknown category slug returns `422` with `Selecciona una categoría válida`.
- Without authentication, these budget API routes return `401`.

## Performance Check

For a user with up to 1,000 expenses in one month:

1. Open `/budget?month=<busy-month>`.
2. Confirm the page renders the monthly summary in under 2 seconds in a normal local or staging environment.
3. Confirm server summary code filters by `user_id` and selected month before grouping expenses by category and pillar.

Expected outcome:

- The summary remains responsive.
- Independent income, expense, limit, and allocation queries run in parallel.
