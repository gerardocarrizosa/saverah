# Implementation Plan: Pillar Budget Tracking

**Branch**: `002-pillar-budget-tracking` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-pillar-budget-tracking/spec.md`

## Summary

Add persistent budget allocations for four fixed pillars — necessary expenses, investments, savings, and leisure — and extend the existing budget summary so monthly income, expenses, and categories roll up into pillar target comparisons. The implementation will add a user-owned `budget_pillar_allocations` table, update the default category catalog in `src/config/constants.ts` with canonical slugs and pillar metadata, preserve existing expense category text, and optionally link expenses to a default catalog slug for reliable future grouping.

All client-visible reads and mutations remain behind Next.js Route Handlers in `src/app/api/budget/*`; Server Components continue to fetch initial data through `src/lib/api/budget.ts`, while Formik forms and interactive Client Components use the configured Axios client.

## Technical Context

**Language/Version**: TypeScript 5, React 19, Next.js 15 App Router

**Primary Dependencies**: Next.js Route Handlers and Server Components, Supabase Auth/PostgreSQL via `@supabase/ssr` and `@supabase/supabase-js`, Axios, Formik, Yup, Tailwind CSS, DaisyUI, Lucide

**Storage**: Supabase PostgreSQL; add `budget_pillar_allocations` with RLS and `user_id`; extend or map existing `expenses` category data with canonical category slugs while preserving historical category text

**Testing**: Current package exposes `npm run lint`; implementation should add/maintain unit coverage for Yup allocation validation and summary rollup helpers if a test runner is introduced, plus manual quickstart validation scenarios in this plan

**Target Platform**: Web application running on Next.js App Router with SSR pages and API Route Handlers

**Project Type**: Web application with frontend and backend in one Next.js project under `src/`

**Performance Goals**: Monthly budget summary loads in under 2 seconds for a user with up to 1,000 expense records in the selected month; queries remain index-friendly by filtering on `user_id` and month date ranges before rollups

**Constraints**: User-facing copy in Spanish; client HTTP through Axios only; forms through Formik and shared Yup schemas; all mutations authenticated through API routes; every user-owned table has `user_id`, RLS, and user-scoped queries; independent server queries use `Promise.all`; no Server Actions

**Scale/Scope**: Personal finance workflow for authenticated users; scope covers persistent four-pillar allocations applied to monthly summaries, fixed global default category catalog, category-to-pillar rollups, target-vs-actual summary values, and preservation of legacy or outside-catalog expense categories

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**I. API Routes Are The Primary Data Layer**: PASS. New allocation reads/writes are defined as `src/app/api/budget/pillar-allocations` Route Handlers. Existing expense and summary APIs are extended rather than bypassed. Client Components will use `src/lib/axios` for updates.

**II. SSR And Server Components By Default**: PASS. Budget pages continue to fetch initial monthly summary, income, expenses, and allocation data during SSR through `src/lib/api/budget.ts` and pass that data into leaf Client Components.

**III. Client HTTP And Forms Are Standardized**: PASS. Allocation editing and expense category selection will be Client Components using Formik and shared Yup schemas from `src/lib/validations/budget.schemas.ts`; no raw client `fetch` or Server Actions are introduced.

**IV. User Data Ownership And Security Are Mandatory**: PASS. `budget_pillar_allocations` will include `user_id`, unique `user_id`, and RLS. API routes derive ownership from `supabase.auth.getUser()` and ignore client-supplied owners.

**V. Performance, Localization, And Clean Boundaries**: PASS. Pillar/category catalog constants belong in `src/config/constants.ts`; rollup logic belongs in `src/lib/api/budget.ts` or `src/lib/utils`; response types belong in `src/types/budget.types.ts`; all user-facing strings remain Spanish while code identifiers remain English.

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
└── tasks.md             # Phase 2 output; not created by this plan
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── (app)/budget/
│   │   ├── page.tsx                         # SSR monthly summary with pillar allocation data
│   │   └── expenses/                         # Expense pages with updated category selector
│   └── api/budget/
│       ├── categories/route.ts               # GET default pillar/category catalog
│       ├── expenses/route.ts                 # GET/POST expenses with default category slug support
│       ├── expenses/[id]/route.ts            # PATCH/DELETE expenses while preserving legacy categories
│       ├── pillar-allocations/route.ts       # GET/PUT selected-month allocation
│       └── summary/route.ts                  # GET monthly pillar/category summary
├── components/budget/
│   ├── AllocationForm.tsx                    # Formik form for four pillar percentages
│   ├── CategoryGrid.tsx                      # Pillar-aware category breakdown display
│   ├── ExpenseForm.tsx                       # Default catalog category picker
│   └── PillarSummary.tsx                     # Spanish target/actual/remaining UI
├── hooks/
│   └── useBudget.ts                          # Axios calls for allocation, expenses, and summary refresh
├── lib/
│   ├── api/budget.ts                         # Auth-scoped Supabase reads/writes and rollups
│   ├── utils/budgetPillars.ts                # Month, percentage, category mapping helpers if needed
│   └── validations/budget.schemas.ts         # Shared Yup allocation/category/expense schemas
├── types/
│   └── budget.types.ts                       # Pillar, category, allocation, summary response types
└── config/
    └── constants.ts                          # Default pillar/category catalog with slugs/colors

supabase/
└── migrations/
    └── 006_add_pillar_budget_allocations.sql # Allocation table, optional expense category slug, indexes/RLS
```

**Structure Decision**: Use the existing `src/` Next.js structure and budget domain files. Add one user-owned allocation table for monthly percentages and keep the default category catalog as application configuration because it is global and fixed for this feature. Preserve existing `expenses.category` values and introduce canonical category slug handling for new and mappable expenses so historical data remains visible.

## Complexity Tracking

No constitution violations or complexity exceptions are required.

## Phase 0: Research Summary

See [research.md](./research.md). Key decisions: use one allocation row per user/month with four fixed percentage columns; keep the category catalog in `src/config/constants.ts`; preserve expense category text while adding canonical slug mapping; return `null` monetary targets when income or allocation data is unavailable.

## Phase 1: Design Summary

See [data-model.md](./data-model.md), [contracts/pillar-allocations.md](./contracts/pillar-allocations.md), [contracts/budget-summary.md](./contracts/budget-summary.md), [contracts/budget-categories.md](./contracts/budget-categories.md), [contracts/budget-expenses.md](./contracts/budget-expenses.md), and [quickstart.md](./quickstart.md).

## Post-Design Constitution Check

**I. API Routes Are The Primary Data Layer**: PASS. Contracts define API Route Handler surfaces for allocation, summary, categories, and expense category assignment; Client Components use Axios.

**II. SSR And Server Components By Default**: PASS. Data model and quickstart keep SSR initial loading in budget pages and reserve Client Components for Formik forms and refresh interactions.

**III. Client HTTP And Forms Are Standardized**: PASS. Shared Yup schemas validate allocation totals, category slugs, and expense mutations on both client forms and API routes.

**IV. User Data Ownership And Security Are Mandatory**: PASS. Persisted allocation rows are user-owned, RLS-protected, and uniquely scoped by user/month. Expense rollups are user-filtered before category or pillar grouping.

**V. Performance, Localization, And Clean Boundaries**: PASS. Summary rollups remain in `src/lib/api`/`src/lib/utils`, independent Supabase queries run in parallel, and all UI/validation copy documented for users is Spanish.
