# Budget and Expenses Section Split Plan

## Goal

Split the current budget experience into two clearer app sections:

```txt
Panel
Recordatorios
Presupuesto
Gastos
```

The target product model is:

- **Presupuesto** becomes the planning area: income, expected income progress, pillar allocation, and monthly budget health.
- **Gastos** becomes the spending area: expense creation, expense history, category breakdowns, and spending analysis.
- **Income stays inside Presupuesto**. It is still required because pillar allocations and expected income progress need a source of money to calculate against.
- Expense API routes can remain under `/api/budget/expenses` for now because they are part of the budget domain internally, even if the user-facing page moves to `/expenses`.

This plan intentionally does **not** implement the change yet. It describes the required routing, UI, data, and future calculation updates.

## Why This Change Helps

### 1. Clearer mental model

The current `/budget` area combines income, expense logging, pillar allocation, category summaries, and quick actions. Splitting the navigation makes the app easier to understand:

```txt
Presupuesto = plan
Gastos = reality
Panel = summary
Recordatorios = obligations
```

Users can go to **Presupuesto** when they want to decide how money should be distributed, and to **Gastos** when they want to record or review what they actually spent.

### 2. Better support for expected income

The issue with fortnightly users is not solved by moving expenses alone, but this split creates the correct place to solve it. **Presupuesto** can become the page that answers:

```txt
¿Cuánto dinero espero recibir?
¿Cuánto ya recibí?
¿Cuánto falta por recibir?
¿Cómo se distribuye por pilares?
```

That allows the pillars to use expected monthly income for planning, while still showing actual received income separately.

### 3. Less noisy expense flow

Expense logging becomes easier to find from the main navigation. The user no longer has to think of expenses as a sub-page of budget.

### 4. Better foundation for future forecasting

Once Presupuesto owns expected income and Gastos owns actual spending, the app can later add:

- Próximo ingreso
- Ingreso pendiente
- Dinero disponible ahora
- Proyección de fin de mes
- Warnings before the next payday
- Pillar allocation based on expected income instead of only logged income

## Current State

- Desktop navigation is defined in `src/app/(app)/layout.tsx` with:
  - `/dashboard` → **Panel**
  - `/reminders` → **Recordatorios**
  - `/budget` → **Presupuesto**
- Mobile navigation is defined in `src/components/MobileNav.tsx` with:
  - `/dashboard` → **Panel**
  - `/reminders` → **Recordatorios**
  - `/budget` → **Presupuesto**
  - `/profile` → **Perfil**
- Expense pages currently live under:
  - `src/app/(app)/budget/expenses/page.tsx`
  - `src/app/(app)/budget/expenses/new/page.tsx`
  - `src/app/(app)/budget/expenses/[id]/edit/page.tsx`
  - `src/app/(app)/budget/expenses/category-migration/page.tsx`
- Income pages currently live under `/budget/income`, and should stay there.
- Client HTTP calls already use API routes under `/api/budget/expenses`, through `src/hooks/useBudget.ts` and direct component calls. These should remain unchanged unless the API is intentionally renamed later.
- `src/app/(app)/budget/page.tsx` currently shows:
  - Budget hero with income, expenses, and balance
  - Month navigation
  - Pillar allocation settings
  - Quick actions for registering income and expenses
  - Pillar summary
- `src/components/budget/BudgetHero.tsx` links the expenses card to `/budget/expenses?month=<selectedMonth>`.
- Several dashboard and budget components link to `/budget/expenses` or `/budget/expenses/new`.

## Key Product Decisions

### 1. Keep income inside Presupuesto

Income should not be promoted to a main navigation item yet.

Rationale:

- Income is necessary for planning, not usually a daily task.
- The main daily task is adding expenses.
- Adding both **Ingresos** and **Gastos** to top-level navigation could make the app feel fragmented.
- Presupuesto can contain income setup, income history, and expected income progress without needing a separate section.

### 2. Move expense UI to `/expenses`

Target user-facing routes:

```txt
/expenses
/expenses/new
/expenses/[id]/edit
/expenses/category-migration
```

The old routes can remain temporarily as redirects:

```txt
/budget/expenses                  → /expenses
/budget/expenses/new              → /expenses/new
/budget/expenses/[id]/edit         → /expenses/[id]/edit
/budget/expenses/category-migration → /expenses/category-migration
```

This avoids breaking existing bookmarks or internal links that are missed during the first pass.

### 3. Keep API routes stable

Keep these API routes as-is for now:

```txt
/api/budget/expenses
/api/budget/expenses/:id
/api/budget/expenses/category-migration
```

Rationale:

- They are internal data routes, not user-facing navigation.
- Expenses are still part of the broader budget domain.
- Keeping them stable reduces risk and avoids unnecessary changes to hooks and forms.

Only consider `/api/expenses` later if the app starts treating expenses as a fully independent domain.

### 4. Presupuesto should show planning, not expense management

Presupuesto should still show expense impact, but it should not be the primary place to manage expenses.

Good content for Presupuesto:

- Income summary
- Expected income progress
- Received income progress
- Pending income
- Pillar allocation settings
- Pillar allocation summary
- Remaining by pillar
- CTA to manage income
- CTA/link to view expenses if needed

Content that should move or stay out of Presupuesto:

- Expense history list
- Expense creation form
- Detailed category spending page
- Expense edit flow

## Proposed Information Architecture

### Panel

Purpose: high-level overview.

Should answer:

```txt
¿Cómo va mi mes?
¿Qué requiere atención?
¿Qué acción rápida puedo tomar?
```

Links from Panel should point to:

- `/expenses/new` for quick expense logging
- `/expenses` for expense details
- `/budget` for allocation and income planning
- `/reminders` for due payments

### Recordatorios

Purpose: upcoming obligations and payment reminders.

No major routing change required.

### Presupuesto

Purpose: plan money before and during the month.

Should answer:

```txt
¿Cuánto dinero espero este mes?
¿Cuánto ya recibí?
¿Cuánto está pendiente?
¿Cómo está distribuido por pilares?
¿Cuánto queda disponible por pilar?
```

Suggested sections:

1. **Resumen del mes**
   - Expected income
   - Received income
   - Pending income
   - Total expenses as context only
   - Projected balance

2. **Ingresos**
   - Link to `/budget/income?month=<selectedMonth>`
   - Link to `/budget/income/new`
   - Later: recurring income schedule and expected income events

3. **Distribución por pilares**
   - Allocation percentages
   - Target amount per pillar
   - Actual spent per pillar
   - Remaining amount per pillar

4. **Configuración del presupuesto**
   - Pillar allocation settings

5. **Gastos as context**
   - Link to `/expenses?month=<selectedMonth>`
   - Small summary only, not full expense management

### Gastos

Purpose: manage actual spending.

Should answer:

```txt
¿Qué gasté?
¿Cuándo lo gasté?
¿En qué categoría/pilar cayó?
¿Cómo se compara contra el presupuesto?
```

Suggested sections:

1. **Hero de gastos**
   - Total expenses for selected month
   - Expense count
   - Last 7 days
   - Top category

2. **Month navigation**
   - Previous / current / next month
   - Preserve `month` query parameter

3. **New expense CTA**
   - `/expenses/new`

4. **Category breakdown**
   - Category totals
   - Percent of total spending

5. **Expense history**
   - List of expenses
   - Edit links to `/expenses/[id]/edit`

## Implementation Phases

### Progress tracker

| Phase | Status | Notes |
| --- | --- | --- |
| Phase 1 — Add top-level Gastos navigation | ✅ Done | Desktop and mobile navigation now include **Gastos**. |
| Phase 2 — Move expense pages to `/expenses` | ✅ Done | Expense overview, new, edit, and category migration pages now exist under `/expenses`. |
| Phase 3 — Add compatibility redirects from old expense routes | ✅ Done | Old `/budget/expenses...` routes redirect to the new `/expenses...` routes. |
| Phase 4 — Update all internal links to expenses | ✅ Done | User-facing links now point to `/expenses`; API calls remain under `/api/budget/expenses`. |
| Phase 5 — Refocus Presupuesto page | ✅ Partially done | Empty-state copy and primary actions were adjusted; a fuller planning UI for expected income remains pending. |
| Phase 6 — Rename or reorganize expense components only if needed | ⏭️ Skipped / not needed now | The plan recommends not doing this in the same PR unless necessary. |
| Phase 7 — Expected income model for accurate pillars | ⬜ Pending | Recurring/fixed income sources, expected income, pending income, and projection calculations still need implementation. |
| Phase 8 — Optional starting balance support | ⬜ Pending / optional | Starting balance support is still future work. |

## Phase 1 — Add top-level Gastos navigation ✅ Done

### Files

- `src/app/(app)/layout.tsx`
- `src/components/MobileNav.tsx`

### Tasks

1. Add **Gastos** to the desktop navigation.
   - Suggested icon: `ReceiptText`, `TrendingDown`, or `CreditCard` from `lucide-react`.
   - Route: `/expenses`.

2. Add **Gastos** to the mobile navigation.
   - Current mobile nav has four items: Panel, Recordatorios, Presupuesto, Perfil.
   - Adding Gastos creates five items if Perfil stays.
   - Decide whether to keep **Perfil** in the bottom nav or move profile access only to the user menu.

### Recommended mobile decision

Use this mobile bottom nav:

```txt
Panel
Recordatorios
Presupuesto
Gastos
Perfil
```

But because labels are currently hidden and only icons are shown, five items should still fit. If labels are re-enabled later, reconsider the layout.

### Acceptance criteria

- Desktop navigation shows **Gastos**.
- Mobile navigation shows a Gastos icon.
- `/expenses` is highlighted when the user is on `/expenses`, `/expenses/new`, or `/expenses/[id]/edit`.
- `/budget` remains highlighted only for budget/income pages, not for expenses.

## Phase 2 — Move expense pages to `/expenses` ✅ Done

### Files to move or recreate

Move these route files:

```txt
src/app/(app)/budget/expenses/page.tsx
→ src/app/(app)/expenses/page.tsx

src/app/(app)/budget/expenses/new/page.tsx
→ src/app/(app)/expenses/new/page.tsx

src/app/(app)/budget/expenses/[id]/edit/page.tsx
→ src/app/(app)/expenses/[id]/edit/page.tsx

src/app/(app)/budget/expenses/category-migration/page.tsx
→ src/app/(app)/expenses/category-migration/page.tsx
```

### Tasks

1. Preserve all current data fetching behavior.
2. Preserve month query support on `/expenses?month=YYYY-MM`.
3. Keep server authentication checks unchanged.
4. Keep API calls unchanged because the API still lives under `/api/budget/expenses`.
5. Update page metadata/titles if present.
6. Ensure all forms still redirect to the new `/expenses` routes.

### Acceptance criteria

- `/expenses` renders the existing expense overview.
- `/expenses?month=YYYY-MM` filters the expense overview by month.
- `/expenses/new` creates an expense and returns to `/expenses`.
- `/expenses/[id]/edit` updates an expense and returns to `/expenses`.
- `/expenses/category-migration` keeps working if still needed.

## Phase 3 — Add compatibility redirects from old expense routes ✅ Done

### Files

Create lightweight redirect route files under the old route path:

```txt
src/app/(app)/budget/expenses/page.tsx
src/app/(app)/budget/expenses/new/page.tsx
src/app/(app)/budget/expenses/[id]/edit/page.tsx
src/app/(app)/budget/expenses/category-migration/page.tsx
```

### Behavior

- `/budget/expenses?month=2026-12` should redirect to `/expenses?month=2026-12`.
- `/budget/expenses/new` should redirect to `/expenses/new`.
- `/budget/expenses/[id]/edit` should redirect to `/expenses/[id]/edit`.
- `/budget/expenses/category-migration?month=2026-12` should redirect to `/expenses/category-migration?month=2026-12`.

### Implementation notes

- Use `redirect()` from `next/navigation` in Server Components.
- Preserve the `month` search parameter where relevant.
- For `[id]/edit`, preserve the dynamic `id` route segment.

### Acceptance criteria

- Old bookmarked URLs do not break.
- Query parameters are preserved.
- Old routes do not duplicate UI or logic.

## Phase 4 — Update all internal links to expenses ✅ Done

### Files with known `/budget/expenses` links

- `src/app/(app)/budget/page.tsx`
- `src/components/budget/BudgetHero.tsx`
- `src/components/budget/QuickLogPanel.tsx`
- `src/components/budget/ActivityFeed.tsx`
- `src/components/budget/ExpensesPageContent.tsx`
- `src/components/budget/ExpenseList.tsx`
- `src/components/budget/EditExpenseForm.tsx`
- `src/components/budget/ExpenseCategoryMigrationClient.tsx`
- `src/app/(app)/budget/expenses/new/page.tsx` after it is moved to `src/app/(app)/expenses/new/page.tsx`
- `src/components/dashboard/QuickActionsBanner.tsx`
- `src/components/dashboard/WealthStream.tsx`
- `src/components/dashboard/RecentActivity.tsx`

### Replacement examples

```txt
/budget/expenses
→ /expenses

/budget/expenses?month=<selectedMonth>
→ /expenses?month=<selectedMonth>

/budget/expenses/new
→ /expenses/new

/budget/expenses/[id]/edit
→ /expenses/[id]/edit

/budget/expenses/category-migration
→ /expenses/category-migration
```

### Do not change

Do not change API calls like these:

```txt
/api/budget/expenses
/api/budget/expenses/:id
```

In code using the configured Axios instance, these appear as:

```txt
api.get('/budget/expenses')
api.post('/budget/expenses')
api.patch(`/budget/expenses/${id}`)
api.delete(`/budget/expenses/${id}`)
```

These are correct because Axios has `/api` as its base URL.

### Acceptance criteria

- No user-facing links point to `/budget/expenses` except intentional redirect routes.
- Expense create/edit flows return to `/expenses`.
- Dashboard quick actions point to `/expenses/new` or `/expenses`.
- Budget page links to `/expenses?month=<selectedMonth>` when referring to spending details.

## Phase 5 — Refocus Presupuesto page ✅ Partially done

### Files

- `src/app/(app)/budget/page.tsx`
- `src/components/budget/BudgetHero.tsx`
- `src/components/budget/QuickLogPanel.tsx`
- `src/components/budget/PillarSummary.tsx`
- Potential new components under `src/components/budget/`

### Tasks

1. Update the empty state copy so it clearly explains that Presupuesto is for planning.

   Suggested copy:

   ```txt
   Configura tus ingresos y distribuye tu dinero por pilares para planificar el mes.
   Luego registra tus gastos desde la sección Gastos para comparar el plan contra la realidad.
   ```

2. Remove or reduce expense logging as a primary quick action from Presupuesto.

   Recommended actions on Presupuesto:

   - **Registrar ingreso** → `/budget/income/new`
   - **Ajustar pilares** → allocation modal/button
   - **Ver gastos** → `/expenses?month=<selectedMonth>` as secondary action

3. Update `BudgetHero` so the expense card is contextual instead of making Presupuesto feel like the expense page.

   Options:

   - Keep a small **Gastos del mes** card that links to `/expenses?month=<selectedMonth>`.
   - Or replace it with **Pendiente por recibir** once expected income is implemented.

4. Keep month navigation on Presupuesto.

5. Keep income links under `/budget/income`.

6. Keep pillar settings visible even when there are no transactions.

### Acceptance criteria

- Presupuesto reads as a planning/allocation page.
- Income is still easy to reach from Presupuesto.
- Expenses are accessible but not the primary activity on Presupuesto.
- Existing pillar allocation behavior remains intact.

## Phase 6 — Rename or reorganize expense components only if needed ⏭️ Skipped / not needed now

### Current situation

Expense UI components currently live under `src/components/budget/`, for example:

```txt
src/components/budget/ExpenseForm.tsx
src/components/budget/ExpenseList.tsx
src/components/budget/ExpensesPageContent.tsx
src/components/budget/EditExpenseForm.tsx
```

This is acceptable for the first implementation because expenses still belong to the budget domain internally.

### Optional cleanup

Later, if the codebase benefits from clearer boundaries, move expense-only components to:

```txt
src/components/expenses/
```

Possible target files:

```txt
src/components/expenses/ExpenseForm.tsx
src/components/expenses/ExpenseList.tsx
src/components/expenses/ExpensesPageContent.tsx
src/components/expenses/EditExpenseForm.tsx
src/components/expenses/DeleteExpenseButton.tsx
src/components/expenses/ExpenseCategoryMigrationClient.tsx
```

### Recommendation

Do **not** do this in the same PR as the route/navigation split unless the implementation stays small. Keep the first change focused on behavior and user-facing structure.

## Phase 7 — Expected income model for accurate pillars ⬜ Pending

This is the part that fixes the original precision issue for fortnightly users. It can be implemented after the navigation split, but the Presupuesto redesign should leave space for it.

### Problem

Current pillar calculations are based on logged income. If a user is paid every 15 days and has not logged income yet, the first days of the month can show misleading progress.

Example:

```txt
Expected monthly income: $2,400
Today: day 10
Received income: $0
Actual current calculation: pillars have no income base
Better behavior: pillars know $2,400 is expected, while showing $0 received so far
```

### Required concepts

Separate these values:

```txt
Expected income
Received income
Pending income
Available money
Allocated money
Spent money
Projected month-end balance
```

These should not be merged into a single `total_income` number.

### Proposed database additions

#### `income_sources`

Recurring or planned income definitions.

```sql
CREATE TABLE income_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  source TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('steady', 'variable', 'other')),
  amount NUMERIC(12, 2) NOT NULL,
  frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'fortnightly', 'twice_monthly', 'monthly', 'custom')),
  next_payment_date DATE NOT NULL,
  second_payment_day INTEGER CHECK (second_payment_day BETWEEN 1 AND 31),
  is_active BOOLEAN DEFAULT true NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
```

Notes:

- `fortnightly` can mean every 14 or 15 days depending on the product decision.
- For Spanish UI, the user-facing label should probably be **Quincenal**.
- `twice_monthly` can support users paid on fixed days such as the 15th and 30th.
- Consider whether **quincenal** in the target market means every 15 days or twice per month. This matters for February and months with 31 days.

#### `income_events`

Expected and received income occurrences.

```sql
CREATE TABLE income_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  income_source_id UUID REFERENCES income_sources(id) ON DELETE SET NULL,
  source TEXT NOT NULL,
  expected_amount NUMERIC(12, 2) NOT NULL,
  received_amount NUMERIC(12, 2),
  expected_at DATE NOT NULL,
  received_at DATE,
  status TEXT NOT NULL CHECK (status IN ('expected', 'received', 'skipped', 'cancelled')) DEFAULT 'expected',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
```

Notes:

- The existing `income` table can either remain as actual received income or eventually be replaced by `income_events`.
- A lower-risk approach is to keep `income` for actual received entries and add `income_sources` for expected income first.
- Later, income entries can be tied to scheduled events.

### Budget summary calculation changes

Extend `BudgetSummary` with planning fields:

```ts
type BudgetSummary = {
  month: string;
  total_income: number; // actual received income, for backwards compatibility
  expected_income: number;
  received_income: number;
  pending_income: number;
  total_expenses: number;
  balance: number;
  projected_balance: number;
  allocation: PillarAllocation | null;
  pillars: PillarSummary[];
  categories: CategorySummary[];
};
```

Update pillar summaries so target amounts can be based on expected income:

```txt
target_amount = expected_income * pillar_percentage
actual_amount = expenses assigned to pillar
remaining_amount = target_amount - actual_amount
```

But also show actual cash reality:

```txt
received_income = income actually received this month
pending_income = expected_income - received_income
available_now = starting_balance + received_income - expenses_so_far
```

### Presupuesto UI after expected income

Add an income progress section:

```txt
Ingresos del mes

Esperado: $2,400
Recibido: $1,200
Pendiente: $1,200
Próximo ingreso: 15 de diciembre
```

For pillars, show both plan and actual spending:

```txt
Gastos necesarios
Asignado: $1,200
Gastado: $450
Restante: $750
```

### Important warning

Expected income should help planning, but it should not pretend the user already has the money.

Use this rule:

```txt
Budget planning uses expected income.
Cash availability uses received income plus starting balance minus expenses.
```

## Phase 8 — Optional starting balance support ⬜ Pending / optional

Expected income alone does not solve users who start using the app before their next payday but still have cash from a previous paycheck.

Add a current balance concept later:

```txt
¿Cuánto dinero tienes disponible actualmente?
```

Possible table:

```sql
CREATE TABLE account_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  balance NUMERIC(12, 2) NOT NULL,
  effective_at DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
```

This enables:

```txt
available_now = latest_starting_balance + received_income - expenses_since_balance_date
```

This is not required for the navigation split, but it is important for accurate cashflow later.

## Route and Link Inventory

### User-facing routes after implementation

```txt
/dashboard
/reminders
/budget
/budget/income
/budget/income/new
/budget/income/[id]/edit
/expenses
/expenses/new
/expenses/[id]/edit
/expenses/category-migration
/profile
```

### API routes after implementation

Keep current API routes:

```txt
/api/budget/summary
/api/budget/income
/api/budget/income/:id
/api/budget/expenses
/api/budget/expenses/:id
/api/budget/expenses/category-migration
/api/budget/pillar-allocations
/api/budget/categories
```

### Redirect routes

Temporary user-facing redirect routes:

```txt
/budget/expenses
/budget/expenses/new
/budget/expenses/[id]/edit
/budget/expenses/category-migration
```

## Things That Could Be Missed

### 1. Active nav matching

If active nav logic checks `pathname.startsWith('/budget')`, then `/budget/expenses` previously appeared under Presupuesto. After moving to `/expenses`, make sure Gastos has its own active state.

### 2. Month preservation

The app already uses `month=YYYY-MM`. Preserve it when navigating between:

```txt
/budget?month=YYYY-MM
/expenses?month=YYYY-MM
/budget/income?month=YYYY-MM
```

Examples:

- From Presupuesto, **Ver gastos** should go to `/expenses?month=<selectedMonth>`.
- From Gastos, **Volver a presupuesto** should go to `/budget?month=<selectedMonth>`.
- Month navigation inside Gastos should stay on `/expenses`, not `/budget/expenses`.

### 3. Form redirects

Expense create/edit forms may still redirect to `/budget/expenses`. Update them to `/expenses`.

### 4. Dashboard quick actions

Dashboard components may still link to `/budget/expenses/new`. Update them to `/expenses/new`.

### 5. Compatibility routes

If old routes are deleted instead of redirected, bookmarks and missed links will 404. Keep redirects for at least one release.

### 6. API naming confusion

Do not confuse user-facing routes with API routes. It is okay for the page to be `/expenses` while the API remains `/api/budget/expenses`.

### 7. Mobile nav crowding

Adding a fifth item may make the bottom nav feel tight if labels are enabled. Since labels are currently hidden, this is acceptable. If labels return, consider moving **Perfil** back to the header/user menu on mobile.

### 8. Presupuesto empty state

If Presupuesto no longer emphasizes expense creation, its empty state must still give the user a clear next step: configure income and allocation first.

### 9. Expected income vs. received income

Do not calculate real available money from expected income. Expected income should improve planning, but received income should drive cash availability.

### 10. Existing docs and tests

Update any docs, tests, or Playwright flows that reference `/budget/expenses`.

## Testing Plan

### Automated checks

Run the available project checks:

```bash
npm run lint
npm run build
```

If tests exist for these flows, run them too.

### Manual verification

#### Navigation

- Desktop nav shows **Panel**, **Recordatorios**, **Presupuesto**, and **Gastos**.
- Mobile nav shows **Gastos**.
- `/budget` activates **Presupuesto**.
- `/expenses` activates **Gastos**.
- `/expenses/new` activates **Gastos**.
- `/expenses/[id]/edit` activates **Gastos**.

#### Expense routes

- `/expenses` loads the current expense page.
- `/expenses?month=2026-12` filters by the selected month.
- Previous/current/next controls stay under `/expenses`.
- New expense creation works.
- Editing an expense works.
- Deleting an expense works.

#### Redirects

- `/budget/expenses` redirects to `/expenses`.
- `/budget/expenses?month=2026-12` redirects to `/expenses?month=2026-12`.
- `/budget/expenses/new` redirects to `/expenses/new`.
- `/budget/expenses/[id]/edit` redirects to `/expenses/[id]/edit`.
- `/budget/expenses/category-migration` redirects to `/expenses/category-migration`.

#### Budget page

- `/budget` still loads the pillar allocation summary.
- Income links still point to `/budget/income` and `/budget/income/new`.
- Expense detail links point to `/expenses?month=<selectedMonth>`.
- Empty state copy explains planning/allocation.

#### Dashboard links

- Quick expense action points to `/expenses/new`.
- Expense overview links point to `/expenses`.
- Budget overview links still point to `/budget`.

## Rollout Recommendation

Implement this in two separate PRs if possible:

### PR 1 — Navigation and route split

- Add **Gastos** nav item.
- Move expense pages to `/expenses`.
- Add compatibility redirects.
- Update internal links.
- Keep API routes unchanged.

### PR 2 — Presupuesto refocus

- Adjust Presupuesto copy and layout.
- Reduce expense creation emphasis on Presupuesto.
- Make income and pillar allocation more prominent.
- Prepare UI space for expected income.

### Later PR — Expected income and projections

- Add recurring income sources.
- Add expected income events or projected income generation.
- Update `BudgetSummary` and pillar calculations.
- Add received/pending/projected income UI.
- Optionally add starting balance.

## Success Criteria

The implementation is successful when:

- Users can clearly distinguish between planning money and logging expenses.
- Income remains available under Presupuesto.
- Expense logging is directly accessible from the main navigation.
- Existing expense functionality continues to work under `/expenses`.
- Old `/budget/expenses` URLs do not break.
- Presupuesto is ready for expected-income-based pillar calculations.

