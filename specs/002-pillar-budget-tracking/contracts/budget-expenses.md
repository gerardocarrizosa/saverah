# Contract: Budget Expenses API Category Extensions

Base paths:

- `/api/budget/expenses`
- `/api/budget/expenses/:id`
- `/api/budget/expenses/category-migration`

All endpoints require an authenticated Supabase session cookie. Client calls must use the configured Axios instance from `src/lib/axios`.

This contract documents the database-backed category catalog changes for the existing expense API. Existing installment behavior remains valid.

## GET `/api/budget/expenses`

Returns categorized expenses for the selected month. Expense rows include the joined category object from `budget_categories`.

### Query Parameters

| Name | Required | Description |
| --- | --- | --- |
| `month` | No | Month to list in `YYYY-MM` format. Defaults to the current month. |

### Success Response

Status: `200`

```json
{
  "data": [
    {
      "id": "9f7c3ac0-bec9-4936-b5fb-1817e1d891af",
      "user_id": "0a9958cc-3b72-4c69-8e2b-9583658b03f1",
      "description": "Compra semanal",
      "amount": 1800,
      "category_id": "8d4c0ef6-ecad-4c69-8156-a7ce3252d5a3",
      "category": {
        "id": "8d4c0ef6-ecad-4c69-8156-a7ce3252d5a3",
        "user_id": null,
        "slug": "groceries",
        "spanish_name": "Supermercado",
        "english_name": "Groceries",
        "pillar": "necessary",
        "color": "#2dd4bf",
        "is_default": true,
        "created_at": "2026-12-10T16:30:00.000Z",
        "updated_at": "2026-12-10T16:30:00.000Z"
      },
      "spent_at": "2026-12-10",
      "notes": null,
      "created_at": "2026-12-10T16:30:00.000Z",
      "installment_group_id": null,
      "installment_number": null,
      "installment_total": null,
      "installment_total_amount": null,
      "installment_start_date": null,
      "installment_end_date": null
    }
  ]
}
```

### Error Responses

- `401`: `{ "error": "Unauthorized" }`
- `422`: `{ "error": "El mes debe tener formato YYYY-MM" }`
- `500`: `{ "error": "Internal server error" }`

## POST `/api/budget/expenses`

Creates an expense using an accessible category row ID. The selected category must be global/default or owned by the authenticated user.

### Request Body: Single Expense

```json
{
  "description": "Compra semanal",
  "amount": 1800,
  "category_id": "8d4c0ef6-ecad-4c69-8156-a7ce3252d5a3",
  "spent_at": "2026-12-10",
  "notes": "Incluye productos de limpieza",
  "is_installment": false,
  "installment_count": null
}
```

### Request Body: Installment Expense

```json
{
  "description": "Viaje de verano",
  "amount": 12000,
  "category_id": "bb629847-7537-4503-a5de-f1bf618dd284",
  "spent_at": "2026-12-10",
  "notes": null,
  "is_installment": true,
  "installment_count": 6
}
```

### Validation Rules

- `category_id` is required for new expenses.
- `category_id` must be a UUID.
- The server verifies that the category is accessible to the authenticated user.
- Existing amount/date/installment validation still applies.

### Success Response

Status: `201`

```json
{
  "data": {
    "id": "9f7c3ac0-bec9-4936-b5fb-1817e1d891af",
    "description": "Compra semanal",
    "amount": 1800,
    "category_id": "8d4c0ef6-ecad-4c69-8156-a7ce3252d5a3",
    "category": {
      "id": "8d4c0ef6-ecad-4c69-8156-a7ce3252d5a3",
      "slug": "groceries",
      "spanish_name": "Supermercado",
      "english_name": "Groceries",
      "pillar": "necessary",
      "color": "#2dd4bf",
      "is_default": true
    },
    "spent_at": "2026-12-10",
    "notes": "Incluye productos de limpieza"
  }
}
```

### Error Responses

- `401`: `{ "error": "Unauthorized" }`
- `422`: `{ "error": ["Selecciona una categoría válida"] }`
- `500`: `{ "error": "Internal server error" }`

## PATCH `/api/budget/expenses/:id`

Updates an existing expense. Users can reclassify an expense by sending a valid `category_id`.

### Request Body: Reclassify Existing Expense

```json
{
  "category_id": "d3fc1595-bfe6-479c-a10a-b6d05d615126"
}
```

### Behavior

- If `category_id` is provided, it must be an accessible category ID.
- If `category_id` is omitted, the existing category relation is preserved.
- The route remains user-scoped and must not update another user's expense.
- For installment series, category/description/amount/note changes are applied to the series according to the current implementation rules; the edited row's date remains individually controlled.

### Success Response

Status: `200`

```json
{
  "data": {
    "id": "e4e1a70c-2042-43fc-af6e-f6c2ef3a7162",
    "description": "Gasto histórico",
    "amount": 500,
    "category_id": "d3fc1595-bfe6-479c-a10a-b6d05d615126",
    "category": {
      "id": "d3fc1595-bfe6-479c-a10a-b6d05d615126",
      "slug": "miscellaneous",
      "spanish_name": "Misceláneos",
      "english_name": "Miscellaneous",
      "pillar": "leisure",
      "color": "#ea580c",
      "is_default": true
    },
    "spent_at": "2026-12-09"
  }
}
```

### Error Responses

- `401`: `{ "error": "Unauthorized" }`
- `422`: `{ "error": ["Selecciona una categoría válida"] }`
- `500`: `{ "error": "Internal server error" }`

## GET `/api/budget/expenses/category-migration`

Returns legacy expenses that still have no `category_id` and can be migrated to the database-backed category catalog.

### Query Parameters

| Name | Required | Description |
| --- | --- | --- |
| `month` | No | Optional month filter in `YYYY-MM` format. If omitted, returns pending legacy expenses across all months. |

### Success Response

Status: `200`

```json
{
  "data": {
    "expenses": [
      {
        "id": "e4e1a70c-2042-43fc-af6e-f6c2ef3a7162",
        "description": "Gasto histórico",
        "amount": 500,
        "spent_at": "2026-12-09",
        "legacy_category": "Categoría antigua",
        "notes": null,
        "installment_group_id": null,
        "suggested_category_id": null
      }
    ],
    "categories": [
      {
        "id": "d3fc1595-bfe6-479c-a10a-b6d05d615126",
        "slug": "miscellaneous",
        "spanish_name": "Misceláneos",
        "english_name": "Miscellaneous",
        "pillar": "leisure",
        "color": "#ea580c",
        "is_default": true
      }
    ]
  }
}
```

### Error Responses

- `401`: `{ "error": "Unauthorized" }`
- `422`: `{ "error": "El mes debe tener formato YYYY-MM" }`
- `500`: `{ "error": "Internal server error" }`

## POST `/api/budget/expenses/category-migration`

Applies selected legacy-expense-to-category mappings. Installment groups are migrated together when a selected expense belongs to a series.

### Request Body

```json
{
  "mappings": [
    {
      "expense_id": "e4e1a70c-2042-43fc-af6e-f6c2ef3a7162",
      "category_id": "d3fc1595-bfe6-479c-a10a-b6d05d615126"
    }
  ]
}
```

### Success Response

Status: `200`

```json
{
  "data": {
    "updated_count": 1,
    "mappings_applied": 1
  }
}
```

### Error Responses

- `401`: `{ "error": "Unauthorized" }`
- `422`: `{ "error": ["Selecciona al menos una categoría para migrar"] }`
- `500`: `{ "error": "Internal server error" }`
