# Research: Pillar Budget Tracking

## Decision: Persist one user-level pillar allocation in a dedicated user-owned table

**Rationale**: The feature requires each authenticated user to save and update a persistent allocation with exactly four fixed pillars. A dedicated `budget_pillar_allocations` table with one row per `user_id` keeps updates simple, makes uniqueness enforceable at the database level, and aligns with Supabase RLS requirements. Storing the four fixed percentages as explicit numeric columns avoids a separate child table and makes total validation straightforward in Yup, API code, and database checks.

**Alternatives considered**:

- Store allocations as JSON in a user settings table. Rejected because it weakens database-level validation and makes ownership/upsert behavior less explicit.
- Create one row per pillar. Rejected for this fixed four-pillar scope because it adds joins and more write complexity without meaningful flexibility.
- Reuse `budget_limits`. Rejected because limits are category-scoped monetary thresholds, while this feature needs user-level percentage allocations.

## Decision: Keep selected month as a summary filter, not an allocation key

**Rationale**: Existing budget APIs already use a `month` query parameter in `YYYY-MM` format and derive date ranges through `getMonthRange` for income and expenses. Pillar allocation is not entered per month; it persists for the user until updated and is applied to whichever month is selected in the summary.

**Alternatives considered**:

- Store allocation month as `YYYY-MM`. Rejected because it implies users must enter separate allocations per month.
- Store separate allocation `year` and `month` integers. Rejected because allocation persistence is user-level, not month-level.

## Decision: Keep the four budget pillars fixed in application constants

**Rationale**: The specification fixes four pillars for this feature: necessary expenses, investments, savings, and leisure. Defining the pillar catalog in `src/config/constants.ts` gives forms, category selectors, and summary rollups one typed source of truth with Spanish labels and English slugs. This follows the clean-boundary rule for constants and avoids storing global reference data in user-owned tables.

**Alternatives considered**:

- Create a `budget_pillars` database table. Rejected because pillars are global, fixed, and not user-owned in this feature.
- Hardcode pillar labels inside components. Rejected because it risks drift and violates the boundary guideline for domain constants.

## Decision: Store the default category catalog as typed constants with canonical slugs, Spanish names, pillar assignment, and color

**Rationale**: The category catalog is global and consistent for all users. Constants are sufficient for a fixed default list and allow compile-time use in forms, validation, and summaries. Each category has a canonical slug that prevents duplicate choices caused by display-name changes or language differences, while Spanish names satisfy localization requirements.

**Alternatives considered**:

- Store default categories in a database table. Rejected for the initial design because the catalog is fixed, not user-editable, and better maintained as versioned code/configuration.
- Continue using the existing `EXPENSE_CATEGORIES` string array only. Rejected because strings do not encode pillar assignment, color, or stable slugs.

## Decision: Preserve `expenses.category` and add canonical `category_slug` support for default-catalog expenses

**Rationale**: Existing historical expenses store category as free text. The feature explicitly requires preserving older and outside-catalog values. Adding an optional `category_slug` column enables reliable default catalog grouping for new and migrated expenses while leaving original category text visible and editable. Existing expenses that map to a default category can be backfilled or mapped at read time; unmapped expenses remain visible and are marked as outside the default catalog.

**Alternatives considered**:

- Replace `expenses.category` with a required foreign key/slug. Rejected because it risks losing or invalidating historical custom categories.
- Use only text matching against `expenses.category`. Rejected because it is fragile across old Spanish labels, renamed categories, accents, and aliases.
- Create user-specific custom category tables. Rejected as out of scope; the specification only requires preserving outside-catalog values, not full custom category management.

## Decision: Extend budget summary response with pillar rollups while retaining total income/expenses/balance and category warning compatibility

**Rationale**: Existing UI and contracts already use `GET /api/budget/summary` for monthly totals and category warnings. Extending the response with `allocation`, `pillars`, and richer category metadata avoids a separate client round trip for summary display and preserves current fields for compatibility. Server-side rollups can fetch monthly income, monthly expenses, limits, and persistent allocation in parallel.

**Alternatives considered**:

- Add a separate `GET /api/budget/pillar-summary` endpoint. Rejected because it would duplicate monthly income/expense queries and split one budget page concern across multiple calls.
- Remove existing category warning shape. Rejected because current budget functionality depends on category limits and warning states.

## Decision: Return unavailable monetary targets as `null`, not zero, when allocation or income is missing

**Rationale**: A zero target implies the user intended to allocate no money. The specification distinguishes between missing income and missing allocation. Returning `null` for `target_amount`, `remaining_amount`, and `target_usage_percentage` when target calculation is unavailable lets the UI show Spanish prompts like “Registra ingresos” or “Crea una asignación” without misleading calculations. Spending totals still display normally.

**Alternatives considered**:

- Return `0` for missing targets. Rejected because it makes all spending appear over budget when no income or allocation exists.
- Hide pillars entirely until allocation exists. Rejected because users should still see spending grouped by pillar and be prompted to create an allocation.

## Decision: Validate allocation totals with decimal-safe precision in shared Yup and API/database checks

**Rationale**: Users may enter decimals, and visually rounded values can be confusing. The implementation should normalize to a defined precision, such as two decimal places, and require the normalized sum to equal exactly 100. Shared Yup validation gives immediate Spanish feedback in the Formik form, while API/database validation prevents invalid writes.

**Alternatives considered**:

- Allow totals within a broad tolerance. Rejected because FR-003 requires the four values to total 100%.
- Use arbitrary floating-point comparison directly. Rejected because JavaScript floating-point behavior can incorrectly fail valid decimal inputs.

## Decision: Keep client interactions in leaf Client Components using Formik and Axios

**Rationale**: The constitution and project conventions require Client Components to use the configured Axios instance and forms to use Formik plus shared Yup schemas. The allocation editor and expense category picker should be leaf Client Components receiving SSR initial data from budget pages.

**Alternatives considered**:

- Use Server Actions for allocation saves. Rejected by the constitution.
- Fetch initial budget state from `useEffect`. Rejected because SSR initial data is available and required for this app.
