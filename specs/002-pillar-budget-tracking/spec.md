# Feature Specification: Pillar Budget Tracking

**Feature Branch**: `feature/budget-pillars`

**Created**: 2026-12-11

**Status**: Implemented

**Input**: User description: "i want this app to save the monthly budget percentages of what i consider the 4 pillars, which are: necessary expenses, investments, savings, leisure. and with those percentages, and the respective categories that live under each pillar, the app can track how much is being spent in each pillar and cagtegory. also i want to update the categories to include the ones missing from this list: [defaultCategories list provided] create a spec for this implementation."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Save persistent pillar percentages (Priority: P1)

As an authenticated user, I want to define the percentage of my budget assigned to each of the four pillars — gastos necesarios, inversiones, ahorros, and ocio — so that my budget reflects my personal financial strategy across months until I decide to change it.

**Why this priority**: The pillar percentages are the foundation for measuring whether monthly spending aligns with the user's intended financial allocation.

**Independent Test**: Can be fully tested by setting percentages, saving them, leaving and returning to the budget area, and confirming the same percentages are displayed across selected months.

**Acceptance Scenarios**:

1. **Given** a user has no saved pillar percentages, **When** they enter percentages for the four pillars that total 100% and save, **Then** the system stores one persistent allocation and shows it as the active allocation for every selected month.
2. **Given** a user has saved pillar percentages, **When** they update one or more percentages and save a valid total, **Then** the system replaces the prior allocation globally for future budget summaries.
3. **Given** a user enters percentages that do not total 100%, **When** they attempt to save, **Then** the system prevents saving and explains in Spanish that the total must equal 100%.
4. **Given** a user switches between months, **When** a pillar allocation has been saved, **Then** the system displays the same saved percentages for each selected month while recalculating targets from that month's income.

---

### User Story 2 - Track spending by pillar and category (Priority: P2)

As an authenticated user, I want expenses to be grouped under database-backed budget categories and their parent pillars so that I can see how much I spent in each category and how that contributes to each pillar's monthly total.

**Why this priority**: Once allocations exist, the user needs clear tracking against those allocations to understand spending behavior and make budgeting decisions.

**Independent Test**: Can be fully tested by recording expenses in multiple categories, viewing the monthly budget summary, and confirming category totals roll up to the correct pillar totals.

**Acceptance Scenarios**:

1. **Given** categories are assigned to pillars, **When** a user records an expense in a category, **Then** the expense amount contributes to both that category's monthly total and the parent pillar's monthly total.
2. **Given** a user has recorded expenses across multiple pillars in the same month, **When** they view the monthly budget summary, **Then** the system shows spending totals for each pillar and returns category totals for that month.
3. **Given** a user has saved pillar percentages and recorded monthly income, **When** they view the monthly budget summary, **Then** the system shows each pillar's target amount, actual spending amount, remaining or over-budget amount, and usage percentage.
4. **Given** a category has no spending in the selected month, **When** the user records or edits expenses, **Then** the category remains available for selecting on expense forms.

---

### User Story 3 - Use the complete database-backed category catalog (Priority: P3)

As an authenticated user, I want the budget categories to be stored in a global category catalog grouped under the four pillars so that common expense, savings, and investment activity can be tracked consistently and reliably through category IDs.

**Why this priority**: A database-backed category catalog improves data quality, supports future custom categories, and prevents category drift caused by free-text labels.

**Independent Test**: Can be fully tested by opening category selection and confirming every active global category appears in Spanish, grouped under its correct pillar, and selectable for expense tracking.

**Acceptance Scenarios**:

1. **Given** the global category catalog, **When** a user selects a category for an expense, **Then** every active global category is available with its Spanish display name and grouped by pillar.
2. **Given** a category belongs to a pillar, **When** the user records spending in that category, **Then** the spending is counted under that exact pillar.
3. **Given** an existing expense has already been assigned a category ID, **When** the user views historical spending, **Then** the expense remains categorized and contributes to the correct pillar.
4. **Given** an existing legacy expense has old category text but no category ID, **When** the user opens the category migration flow, **Then** the system preserves the original category text, suggests a matching catalog category when possible, and lets the user permanently assign a category ID.

---

### Edge Cases

- A user attempts to save negative percentages, percentages above 100%, blank percentages, or non-numeric values.
- The four pillar percentages contain decimals and visually appear rounded, but the saved values must still total exactly 100% according to the system's accepted precision.
- A selected month has saved pillar percentages but no recorded income; the system shows saved percentages and spending totals while monetary targets are unavailable.
- A selected month has income but no saved pillar percentages exist for the user; the system prompts the user to create a persistent allocation before showing target comparisons.
- Expenses near month boundaries must be counted in the month that matches the expense date shown to the user.
- Duplicate category labels must not create duplicate category choices; selectors use the category row ID as the stable form value.
- Legacy expenses with no category ID are handled through the migration flow before participating in normal budget summaries.
- Installment expenses must retain installment metadata and apply category changes consistently across a related installment group where implemented.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to save one persistent allocation containing exactly four pillars: necessary expenses, investments, savings, and leisure.
- **FR-002**: Each persistent allocation MUST store a percentage for every pillar.
- **FR-003**: The system MUST require the four pillar percentages to total 100% before the allocation can be saved.
- **FR-004**: The system MUST reject blank, negative, non-numeric, or greater-than-100 percentage values for any pillar.
- **FR-005**: Users MUST be able to view and update their saved pillar percentages from any selected month.
- **FR-006**: Allocation changes MUST persist as the user's single active allocation and apply to all month summaries until changed again.
- **FR-007**: The system MUST associate every global/default budget category with exactly one of the four pillars.
- **FR-008**: Users MUST be able to assign an expense to one accessible budget category using its category ID.
- **FR-009**: The system MUST calculate monthly spending totals per category using expenses dated within the selected month.
- **FR-010**: The system MUST calculate monthly spending totals per pillar by summing spending from all categories assigned to each pillar.
- **FR-011**: When monthly income is available, the system MUST calculate each pillar's target monetary amount from the user's saved percentage allocation.
- **FR-012**: When target monetary amounts are available, the system MUST show each pillar's actual spending, remaining amount or over-budget amount, and percentage of target used.
- **FR-013**: The monthly summary API MUST return category-level spending inside the associated pillar and as a top-level category summary list.
- **FR-014**: The system MUST preserve existing legacy expense category text until a category migration assigns a category ID.
- **FR-015**: Existing expenses assigned to a catalog category ID MUST contribute to the correct category and pillar totals.
- **FR-016**: Legacy expenses without category IDs MUST be available in a Spanish category migration workflow that lets users assign catalog categories.
- **FR-017**: All user-facing labels, validation messages, summaries, and category names for this feature MUST be presented in Spanish.
- **FR-018**: The initial global default category catalog MUST include the following categories and pillar assignments, with optional additional seeded global categories allowed where the database migration includes them:

| Pillar | Category Slug | Spanish Name | English Name | Color |
|--------|---------------|--------------|--------------|-------|
| necessary | housing | Vivienda | Housing | #0f766e |
| necessary | utilities | Servicios públicos | Utilities | #0d9488 |
| necessary | internet-phone | Internet y teléfono | Internet & Phone | #14b8a6 |
| necessary | groceries | Supermercado | Groceries | #2dd4bf |
| necessary | transportation | Transporte | Transportation | #115e59 |
| necessary | healthcare | Salud | Healthcare | #047857 |
| necessary | insurance | Seguros | Insurance | #059669 |
| necessary | debt-obligations | Obligaciones de deuda | Debt Obligations | #10b981 |
| necessary | household | Hogar | Household | #134e4a |
| necessary | personal-care | Cuidado personal | Personal Care | #0f766e |
| necessary | family-obligations | Obligaciones familiares | Family Obligations | #0d9488 |
| necessary | taxes | Impuestos | Taxes | #14b8a6 |
| necessary | education | Educación | Education | #2dd4bf |
| necessary | pets | Mascotas | Pets | #115e59 |
| necessary | banking-fees | Bancos y comisiones | Banking & Fees | #047857 |
| necessary | emergency-repairs | Emergencias y reparaciones | Emergency / Repairs | #059669 |
| investments | investments | Inversiones | Investments | #7c3aed |
| investments | retirement | Retiro | Retirement | #8b5cf6 |
| savings | emergency-fund | Fondo de emergencia | Emergency Fund | #2563eb |
| savings | savings-goals | Metas de ahorro | Savings Goals | #3b82f6 |
| savings | extra-debt-payments | Pagos extra de deuda | Extra Debt Payments | #60a5fa |
| leisure | restaurants-dining | Restaurantes y comidas | Restaurants & Dining | #f59e0b |
| leisure | entertainment | Entretenimiento | Entertainment | #fb923c |
| leisure | subscriptions | Suscripciones | Subscriptions | #f97316 |
| leisure | shopping | Compras | Shopping | #ea580c |
| leisure | hobbies | Pasatiempos | Hobbies | #c2410c |
| leisure | travel-vacations | Viajes y vacaciones | Travel & Vacations | #fdba74 |
| leisure | fitness-wellness | Fitness y bienestar | Fitness & Wellness | #f59e0b |
| leisure | personal-development | Desarrollo personal | Personal Development | #fb923c |
| leisure | social-activities | Actividades sociales | Social Activities | #f97316 |
| leisure | miscellaneous | Misceláneos | Miscellaneous | #ea580c |
| leisure | gifts | Regalos | Gifts | #c2410c |
| leisure | donations | Donaciones | Donations | #fdba74 |
| leisure | beauty-self-care | Belleza y autocuidado | Beauty & Self-care | #f59e0b |
| leisure | gaming | Videojuegos | Gaming | #fb923c |
| leisure | alcohol-nightlife | Alcohol y vida nocturna | Alcohol & Nightlife | #f97316 |

### Key Entities *(include if feature involves data)*

- **Pillar Allocation**: The user's saved budget percentage plan. It contains four pillar percentages that together define how the user intends to distribute their budget and persists across months until updated.
- **Budget Pillar**: One of the four top-level financial groups: necessary expenses, investments, savings, and leisure. Each pillar has a Spanish display label and contains one or more categories.
- **Budget Category**: A selectable database-backed classification for an expense. Each category has a unique row ID, slug, Spanish name, English reference name, display color, default/custom ownership metadata, and exactly one parent pillar.
- **Expense**: A recorded spending entry with an amount, date, and category ID. Expenses determine category and pillar spending totals for the month matching the expense date.
- **Expense Category Migration Item**: A legacy expense with old category text and no category ID that can be migrated to a catalog category.
- **Monthly Budget Summary**: A month-specific view that applies the user's persistent pillar allocation to selected-month income and compares targets against actual spending, with category breakdowns under each pillar.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can save or update a complete persistent four-pillar allocation in under 2 minutes.
- **SC-002**: 100% of saved allocations contain all four pillars and total exactly 100%.
- **SC-003**: 100% of expenses assigned to accessible category IDs are included in the correct category and pillar totals for the selected month.
- **SC-004**: The monthly budget summary shows pillar totals and returns category breakdowns for a selected month in under 2 seconds for a user with up to 1,000 expense records in that month.
- **SC-005**: A user can identify whether each pillar is under or over its monthly target within 10 seconds of opening the monthly budget summary.
- **SC-006**: The category selector includes active global categories displayed in Spanish and grouped or otherwise identifiable by pillar.
- **SC-007**: Existing legacy expenses can be reviewed in the migration tool with no loss of amount, date, notes, installment metadata, or original category text before migration.
- **SC-008**: At least 90% of tested users can correctly explain which categories contribute to a pillar total after reviewing the budget summary and category data.

## Assumptions

- The feature is intended for authenticated users managing their own personal budget data.
- The selected calendar month controls income and expense filtering, not allocation persistence.
- Pillar percentages are applied to the user's recorded income for the selected month when calculating target monetary amounts.
- If no income is recorded for a selected month, the system still displays the persisted pillar percentages and spending totals, but does not require target monetary comparisons to be meaningful.
- The four pillars are fixed for this feature: necessary expenses, investments, savings, and leisure.
- The global/default category catalog is seeded in the database and can be read by all authenticated users, while expense records remain user-specific.
- Category slugs remain useful metadata, but expense forms submit category IDs as the stable relational value.
- Spanish is the product language for all user-facing text, while English category names may be retained as reference metadata.
- Existing budget functionality for income, expenses, limits, and installments remains in scope and should be extended rather than replaced.
