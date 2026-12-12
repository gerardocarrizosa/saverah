---

description: "Task list for Pillar Budget Tracking implementation"
---

# Tasks: Pillar Budget Tracking

**Input**: Design documents from `/specs/002-pillar-budget-tracking/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md, `.specify/memory/constitution.md`

**Tests**: Automated test tasks are not included because the feature spec does not explicitly request TDD or a new automated test suite. Manual validation is covered with `quickstart.md` tasks in each relevant phase.

**Organization**: Tasks are grouped by user story so each story can be implemented and validated independently.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel because it touches different files and does not depend on incomplete same-phase tasks
- **[Story]**: Which user story the task supports
- All implementation tasks include exact file paths

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish shared files and type/config scaffolding needed by all budget pillar work.

- [X] T001 Create the migration file for pillar allocation and category catalog storage in `supabase/migrations/006_add_pillar_budget_allocations.sql`
- [X] T002 [P] Introduce typed budget pillar and default category metadata in `src/config/constants.ts`
- [X] T003 [P] Add allocation, pillar, category, migration, expense, and summary response type scaffolding in `src/types/budget.types.ts`
- [X] T004 [P] Create the budget pillar utility module in `src/lib/utils/budgetPillars.ts`
- [X] T005 [P] Add shared Yup schema scaffolding for month, category ID, migration mappings, and pillar allocation inputs in `src/lib/validations/budget.schemas.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Implement cross-cutting data, validation, and helper foundations that MUST be complete before any user story work begins.

**⚠️ CRITICAL**: No user story work should begin until this phase is complete.

- [X] T006 Implement `budget_pillar_allocations`, `budget_categories`, nullable `expenses.category_id`, indexes, checks, updated timestamps, and RLS policies in `supabase/migrations/006_add_pillar_budget_allocations.sql`
- [X] T007 Implement canonical `YYYY-MM` month validation and selected-month normalization helpers in `src/lib/utils/budgetPillars.ts`
- [X] T008 Implement budget pillar helpers, default category helpers, and category summary rollup helpers in `src/lib/utils/budgetPillars.ts`
- [X] T009 Add Supabase database type entries for `budget_pillar_allocations`, `budget_pillar_allocation_history`, `budget_categories`, and `expenses.category_id` in `src/types/supabase.ts`
- [X] T010 Update create/update expense Yup schemas to accept `category_id` and migration schemas to accept expense/category ID mappings in `src/lib/validations/budget.schemas.ts`
- [X] T011 Update budget API data imports and shared helper usage for month/category validation in `src/lib/api/budget.ts`
- [X] T012 Normalize budget route validation errors to Spanish `422` responses in `src/app/api/budget/summary/route.ts`, `src/app/api/budget/expenses/route.ts`, `src/app/api/budget/expenses/[id]/route.ts`, and `src/app/api/budget/expenses/category-migration/route.ts`

**Checkpoint**: Database, shared types, validation, and helper foundations are ready for user story implementation.

---

## Phase 3: User Story 1 - Save persistent pillar percentages (Priority: P1) 🎯 MVP

**Goal**: Authenticated users can create, update, view, and return to persistent percentages for the four fixed pillars: gastos necesarios, inversiones, ahorros, and ocio.

**Independent Test**: Set valid percentages from `/budget?month=2026-12`, leave and return to the budget area, confirm the same percentages are displayed, confirm invalid totals are rejected in Spanish, and confirm another month reuses the same allocation.

### Implementation for User Story 1

- [X] T013 [US1] Implement `getPillarAllocation` and `upsertPillarAllocation` server data functions in `src/lib/api/budget.ts`
- [X] T014 [US1] Implement authenticated `GET /api/budget/pillar-allocations` in `src/app/api/budget/pillar-allocations/route.ts`
- [X] T015 [US1] Implement authenticated `PUT /api/budget/pillar-allocations` with shared Yup allocation validation and upsert behavior in `src/app/api/budget/pillar-allocations/route.ts`
- [X] T016 [P] [US1] Build the Formik four-pillar allocation editor with Spanish labels and validation feedback in `src/components/budget/AllocationForm.tsx`
- [X] T017 [US1] Add Axios methods for fetching and saving pillar allocations in `src/hooks/useBudget.ts`
- [X] T018 [US1] Render the persistent allocation editor with SSR-provided summary data in `src/app/(app)/budget/page.tsx` and `src/components/budget/PillarAllocationSettingsButton.tsx`
- [ ] T019 [US1] Validate quickstart scenarios 1, 2, and 3 against `specs/002-pillar-budget-tracking/quickstart.md`

**Checkpoint**: User Story 1 is independently functional and is the MVP scope.

---

## Phase 4: User Story 2 - Track spending by pillar and category (Priority: P2)

**Goal**: Monthly categorized expenses roll up into database-backed categories and their parent pillars, and saved allocations plus monthly income produce target, actual, remaining, and usage values per pillar.

**Independent Test**: Record income and expenses in multiple default categories for a selected month, view `/budget?month=2026-12`, and confirm category totals roll up to the correct pillar totals and target comparisons.

### Implementation for User Story 2

- [X] T020 [P] [US2] Finalize `BudgetSummary`, `PillarSummary`, and `CategorySummary` types in `src/types/budget.types.ts`
- [X] T021 [P] [US2] Implement monthly category totals, pillar totals, target calculations, and status helpers in `src/lib/utils/budgetPillars.ts`
- [X] T022 [US2] Extend `getBudgetSummary` to fetch income, expenses with joined categories, limits, and allocation in parallel and return pillar/category rollups in `src/lib/api/budget.ts`
- [X] T023 [US2] Update `GET /api/budget/summary` to return the extended response contract and Spanish month validation errors in `src/app/api/budget/summary/route.ts`
- [X] T024 [P] [US2] Build the Spanish pillar target/actual/remaining display component in `src/components/budget/PillarSummary.tsx`
- [X] T025 [US2] Update category breakdown UI to support pillar metadata and default category values in `src/components/budget/CategoryGrid.tsx`
- [X] T026 [US2] Integrate `PillarSummary` on the monthly budget page in `src/app/(app)/budget/page.tsx`
- [X] T027 [US2] Update budget refresh state to handle the extended summary shape in `src/hooks/useBudget.ts`
- [ ] T028 [US2] Validate quickstart scenarios 5 and 6 plus the performance check against `specs/002-pillar-budget-tracking/quickstart.md`

**Checkpoint**: User Story 2 is independently functional with correct rollups and target comparisons.

---

## Phase 5: User Story 3 - Use the database-backed category catalog (Priority: P3)

**Goal**: The app exposes the Spanish category catalog grouped by pillar, uses category IDs for new expenses, and gives legacy expenses a migration flow to assign category IDs.

**Independent Test**: Open the expense category selector, confirm active categories appear in Spanish under the correct pillar, create expenses with category IDs, and confirm old legacy category rows can be reviewed and migrated.

### Implementation for User Story 3

- [X] T029 [US3] Populate the pillar-ordered default category metadata in `src/config/constants.ts` and seed global category rows in `supabase/migrations/006_add_pillar_budget_allocations.sql`
- [X] T030 [US3] Implement authenticated `GET /api/budget/categories` returning pillars and accessible database categories in `src/app/api/budget/categories/route.ts`
- [X] T031 [US3] Update `createExpense` and `updateExpense` to validate accessible `category_id` values in `src/lib/api/budget.ts`
- [X] T032 [US3] Update `getExpenses` to join `budget_categories` and return category objects in `src/lib/api/budget.ts`
- [X] T033 [US3] Update `GET` and `POST /api/budget/expenses` to validate category IDs and return expense category objects in `src/app/api/budget/expenses/route.ts`
- [X] T034 [US3] Update `PATCH /api/budget/expenses/:id` to support reclassification by `category_id` in `src/app/api/budget/expenses/[id]/route.ts`
- [X] T035 [P] [US3] Replace the expense category selector with a pillar-grouped Spanish catalog selector that submits `category_id` in `src/components/budget/ExpenseForm.tsx` and `src/app/(app)/budget/expenses/new/page.tsx`
- [X] T036 [P] [US3] Update the edit expense form to reclassify by category ID in `src/components/budget/EditExpenseForm.tsx`
- [X] T037 [US3] Build the category migration API and UI for legacy expenses in `src/app/api/budget/expenses/category-migration/route.ts`, `src/app/(app)/budget/expenses/category-migration/page.tsx`, and `src/components/budget/ExpenseCategoryMigrationClient.tsx`
- [ ] T038 [US3] Validate quickstart scenarios 4 and 7 against `specs/002-pillar-budget-tracking/quickstart.md`

**Checkpoint**: User Story 3 is independently functional with the category catalog and legacy migration behavior.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Finish integration details, ensure no Spanish copy or data-shape regressions remain, and validate the full feature end-to-end.

- [X] T039 [P] Audit all user-facing copy for Spanish localization in `src/components/budget/AllocationForm.tsx`, `src/components/budget/PillarSummary.tsx`, `src/components/budget/CategoryGrid.tsx`, `src/components/budget/ExpenseForm.tsx`, `src/components/budget/EditExpenseForm.tsx`, and `src/components/budget/ExpenseCategoryMigrationClient.tsx`
- [X] T040 [P] Audit API success/error response shapes for `{ data: ... }` and `{ error: ... }` in `src/app/api/budget/pillar-allocations/route.ts`, `src/app/api/budget/categories/route.ts`, `src/app/api/budget/summary/route.ts`, `src/app/api/budget/expenses/route.ts`, `src/app/api/budget/expenses/[id]/route.ts`, and `src/app/api/budget/expenses/category-migration/route.ts`
- [X] T041 Update dashboard budget consumers for any extended summary type changes in `src/components/dashboard/BudgetAlerts.tsx` and `src/components/dashboard/BudgetOverviewCard.tsx`
- [X] T042 [P] Update validation notes if implementation behavior differs from the documented scenarios in `specs/002-pillar-budget-tracking/quickstart.md`
- [X] T043 Run lint and fix any feature-related issues reported by `npm run lint` using `package.json`
- [ ] T044 Execute the full manual validation guide and record any follow-up issues in `specs/002-pillar-budget-tracking/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; can start immediately.
- **Foundational (Phase 2)**: Depends on Setup completion; blocks all user story work.
- **User Story 1 (Phase 3)**: Depends on Foundational completion; delivers the MVP.
- **User Story 2 (Phase 4)**: Depends on Foundational completion and benefits from US1 allocation data, but rollups remain independently testable with missing allocation behavior.
- **User Story 3 (Phase 5)**: Depends on Foundational category schema; it strengthens category data quality used by US2 and can be validated independently through selector and migration flows.
- **Polish (Phase 6)**: Depends on the selected user stories being complete.

### User Story Dependencies

- **User Story 1 (P1)**: No dependency on other user stories; it is the recommended MVP.
- **User Story 2 (P2)**: Can start after Foundation; target comparison behavior is richer after US1, but category/pillar spending rollups can be validated without saved allocations.
- **User Story 3 (P3)**: Can start after Foundation; it strengthens category data quality used by US2 but can be validated independently through the selector and migration APIs.

### Within Each User Story

- Server data functions before API routes.
- Shared Yup schemas before mutating API route validation.
- Types and helpers before UI components consuming extended response shapes.
- API route implementation before Axios hook integration.
- SSR page integration before manual quickstart validation.

### Parallel Opportunities

- Setup tasks T002, T003, T004, and T005 can run in parallel.
- Foundational migration work T006 can run while helper/type work T007, T008, T009, and T010 proceeds in parallel.
- After Foundation, US1 UI task T016 can run in parallel with US1 API work T014 and T015 once T013 is defined.
- US2 type/helper/component tasks T020, T021, and T024 can run in parallel before integration tasks T022 and T026.
- US3 UI tasks T035 and T036 can run in parallel with API route work T030, T033, T034, and T037 after category catalog data access is complete.

---

## Parallel Example: User Story 1

```bash
Task: "Build the Formik four-pillar allocation editor with Spanish labels and validation feedback in src/components/budget/AllocationForm.tsx"
Task: "Implement authenticated GET /api/budget/pillar-allocations in src/app/api/budget/pillar-allocations/route.ts"
Task: "Implement authenticated PUT /api/budget/pillar-allocations with shared Yup allocation validation and upsert behavior in src/app/api/budget/pillar-allocations/route.ts"
```

## Parallel Example: User Story 2

```bash
Task: "Finalize BudgetSummary, PillarSummary, and CategorySummary types in src/types/budget.types.ts"
Task: "Implement monthly category totals, pillar totals, target calculations, and status helpers in src/lib/utils/budgetPillars.ts"
Task: "Build the Spanish pillar target/actual/remaining display component in src/components/budget/PillarSummary.tsx"
```

## Parallel Example: User Story 3

```bash
Task: "Implement authenticated GET /api/budget/categories returning pillars and accessible categories in src/app/api/budget/categories/route.ts"
Task: "Replace the expense category selector with a pillar-grouped Spanish catalog selector that submits category_id in src/components/budget/ExpenseForm.tsx"
Task: "Build the category migration API and UI for legacy expenses"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational prerequisites.
3. Complete Phase 3: User Story 1.
4. Stop and validate quickstart scenarios 1, 2, and 3.
5. Demo persistent allocation creation/update before continuing to rollups and catalog expansion.

### Incremental Delivery

1. Deliver Setup + Foundation so migrations, types, validation, and helpers are ready.
2. Deliver US1 so users can save persistent pillar percentages.
3. Deliver US2 so the budget page compares pillar targets against monthly spending.
4. Deliver US3 so category selection and legacy category migration are complete.
5. Run Polish tasks and full quickstart validation before release.

### Parallel Team Strategy

With multiple developers:

1. Pair on T006 migration and shared helper/type alignment.
2. After Foundation, assign one developer to US1 allocation APIs/UI, one to US2 summary rollups/UI, and one to US3 catalog/expense APIs/UI.
3. Integrate through `src/lib/api/budget.ts` and `src/types/budget.types.ts` carefully because these files are shared touchpoints.

---

## Notes

- [P] tasks are parallelizable only when their listed file paths do not overlap with another in-progress task.
- All client-visible reads and mutations must remain behind `src/app/api/` Route Handlers.
- Client-side HTTP must use `src/lib/axios`; do not add raw client `fetch` or Server Actions.
- Forms must use Formik and shared Yup schemas from `src/lib/validations/budget.schemas.ts`.
- All user-facing copy must remain in Spanish; code identifiers and file names remain in English.
