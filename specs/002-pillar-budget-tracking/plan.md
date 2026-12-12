# Implementation Plan: Pillar Budget Tracking

**Branch**: `feature/budget-pillars` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-pillar-budget-tracking/spec.md`

## Summary

Add persistent budget allocations for four fixed pillars — necessary expenses, investments, savings, and leisure — and extend the existing budget summary so monthly income, expenses, and database-backed categories roll up into pillar target comparisons. The implementation adds a user-owned `budget_pillar_allocations` table, a global/user-capable `budget_categories` table, and a category relation from `expenses.category_id` to `budget_categories.id`. Legacy expense category text is retained temporarily so existing rows can be reviewed and migrated through a dedicated category migration flow.

All client-visible reads and mutations remain behind Next.js Route Handlers in `src/app/api/budget/*`; Server Components continue to fetch initial data through `src/lib/api/budget.ts`, while Formik forms and interactive Client Components use the configured Axios client.

## Technical Context

**Language/Version**: TypeScript 5, React 19, Next.js 15 App Router

**Primary Dependencies**: Next.js Route Handlers and Server Components, Supabase Auth/PostgreSQL via `@supabase/ssr` and `@supabase/supabase-js`, Axios, Formik, Yup, Tailwind CSS, DaisyUI, Lucide

**Storage**: Supabase PostgreSQL; add `budget_pillar_allocations` with RLS and `user_id`; add `budget_categories`; add `expenses.category_id` as the expense-to-category relation; keep legacy `expenses.category` temporarily for category migration.

**Testing**: Current package exposes `npm run lint`; implementation should add/maintain unit coverage for Yup allocation validation and summary rollup helpers if a test runner is introduced, plus manual quickstart validation scenarios in this plan.

**Target Platform**: Web application running on Next.js App Router with SSR pages and API Route Handlers

**Project Type**: Web application with frontend and backend in one Next.js project under `src/`

**Performance Goals**: Monthly budget summary loads in under 2 seconds for a user with up to 1,000 expense records in the selected month; queries remain index-friendly by filtering on `user_id` and month date ranges before rollups.

**Constraints**: User-facing copy in Spanish; client HTTP through Axios only; forms through Formik and shared Yup schemas; all mutations authenticated through API routes; every user-owned table has `user_id`, RLS, and user-scoped queries; independent server queries use `Promise.all`; no Server Actions.

**Scale/Scope**: Personal finance workflow for authenticated users; scope covers persistent four-pillar allocations applied to monthly summaries, a database-backed category catalog, category-to-pillar rollups, target-vs-actual summary values, and a category migration flow for legacy expense category text.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**I. API Routes Are The Primary Data Layer**: PASS. New allocation reads/writes are defined as `src/app/api/budget/pillar-allocations` Route Handlers. Existing expense and summary APIs are extended rather than bypassed. Client Components use `src/lib/axios` for updates.

**II. SSR And Server Components By Default**: PASS. Budget pages continue to fetch initial monthly summary, income, expenses, allocation data, and migration preview data during SSR through `src/lib/api/budget.ts` and pass that data into leaf Client Components.

**III. Client HTTP And Forms Are Standardized**: PASS. Allocation editing, expense category selection, and category migration use Client Components with Formik/shared Yup where applicable and Axios for client HTTP.

**IV. User Data Ownership And Security Are Mandatory**: PASS. `budget_pillar_allocations` includes `user_id`, unique `user_id`, and RLS. `budget_categories` separates global rows from user-owned rows through `user_id` and RLS. API routes derive ownership from `supabase.auth.getUser()` and ignore client-supplied owners.

**V. Performance, Localization, And Clean Boundaries**: PASS. Pillar constants belong in `src/config/constants.ts`; category rows live in the database; rollup logic belongs in `src/lib/api/budget.ts` and `src/lib/utils`; response types belong in `src/types/budget.types.ts`; all user-facing strings remain Spanish while code identifiers remain English.

No constitution violations identified.

## Project Structure

### Documentation (this feature)

```text
specs/002-pillar-budget-tracking/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── budget-categories.md
│   ├── budget-expenses.md
│   ├── budget-summary.md
│   └── pillar-allocations.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── (app)/budget/
│   │   ├── page.tsx                                   # SSR monthly summary with pillar allocation data
│   │   └── expenses/
│   │       ├── page.tsx                                # SSR expense list using joined categories
│   │       ├── new/page.tsx                            # Expense form with category_id selector
│   │       ├── [id]/edit/page.tsx                      # Edit form with category_id selector
│   │       └── category-migration/page.tsx             # SSR migration preview for legacy category text
│   └── api/budget/
│       ├── categories/route.ts                         # GET accessible category catalog
│       ├── expenses/route.ts                           # GET/POST expenses with category_id support
│       ├── expenses/[id]/route.ts                      # PATCH/DELETE expenses with category_id support
│       ├── expenses/category-migration/route.ts        # GET/POST legacy category migration
│       ├── pillar-allocations/route.ts                 # GET/PUT persistent allocation
│       └── summary/route.ts                            # GET monthly pillar/category summary
├── components/budget/
│   ├── AllocationForm.tsx                              # Formik form for four pillar percentages
│   ├── CategoryGrid.tsx                                # Category warning/limit card grid
│   ├── ExpenseCategoryMigrationClient.tsx              # Migration UI for legacy category text
│   ├── ExpenseForm.tsx                                 # Default catalog category picker using category_id
│   ├── EditExpenseForm.tsx                             # Edit form using category_id
│   ├── PillarAllocationSettingsButton.tsx              # Allocation modal trigger
│   └── PillarSummary.tsx                               # Spanish target/actual/remaining UI
├── hooks/
│   ├── useBudget.ts                                    # Axios calls for allocation, expenses, and summary refresh
│   └── useBudgetCategories.ts                          # Axios category catalog hook
├── lib/
│   ├── api/budget.ts                                   # Auth-scoped Supabase reads/writes, category migration, and rollups
│   ├── utils/budgetPillars.ts                          # Month, percentage, category, and summary helpers
│   └── validations/budget.schemas.ts                   # Shared Yup allocation/category/expense schemas
├── types/
│   ├── budget.types.ts                                 # Pillar, category, allocation, migration, expense, and summary types
│   └── supabase.ts                                     # Supabase table types
└── config/
    └── constants.ts                                    # Pillar constants and default category metadata

supabase/
└── migrations/
    └── 006_add_pillar_budget_allocations.sql           # Allocation table, category table, category FK, indexes/RLS
```

**Structure Decision**: Use the existing `src/` Next.js structure and budget domain files. Add one user-owned allocation table for percentages, add `budget_categories` for the global/default and future user-owned category catalog, and use `expenses.category_id` as the reliable relation for new and migrated expenses. Preserve legacy `expenses.category` text until the migration flow assigns category IDs.

## Complexity Tracking

No constitution violations or complexity exceptions are required.

## Phase 0: Research Summary

See [research.md](./research.md). Key decisions: use one allocation row per user with four fixed percentage columns; keep pillar constants in `src/config/constants.ts`; store category rows in `budget_categories`; reference expense categories by `category_id`; migrate legacy category text with an explicit user-reviewed flow; return `null` monetary targets when income or allocation data is unavailable.

## Phase 1: Design Summary

See [data-model.md](./data-model.md), [contracts/pillar-allocations.md](./contracts/pillar-allocations.md), [contracts/budget-summary.md](./contracts/budget-summary.md), [contracts/budget-categories.md](./contracts/budget-categories.md), [contracts/budget-expenses.md](./contracts/budget-expenses.md), and [quickstart.md](./quickstart.md).

## Post-Design Constitution Check

**I. API Routes Are The Primary Data Layer**: PASS. Contracts define API Route Handler surfaces for allocation, summary, categories, expenses, and legacy category migration; Client Components use Axios.

**II. SSR And Server Components By Default**: PASS. Data model and quickstart keep SSR initial loading in budget pages and reserve Client Components for Formik forms and migration interactions.

**III. Client HTTP And Forms Are Standardized**: PASS. Shared Yup schemas validate allocation totals, category IDs, migration mappings, and expense mutations on both client forms and API routes where applicable.

**IV. User Data Ownership And Security Are Mandatory**: PASS. Persisted allocation rows are user-owned, RLS-protected, and uniquely scoped by user. Expense rollups are user-filtered before category or pillar grouping. Category access is limited to global categories and the authenticated user's categories.

**V. Performance, Localization, And Clean Boundaries**: PASS. Summary rollups remain in `src/lib/api`/`src/lib/utils`, independent Supabase queries run in parallel, and all UI/validation copy documented for users is Spanish.
