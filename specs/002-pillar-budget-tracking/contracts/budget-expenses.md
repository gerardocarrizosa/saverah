# Contract: Budget Expenses API Category Extensions

Base paths:

- `/api/budget/expenses`
- `/api/budget/expenses/:id`

All endpoints require an authenticated Supabase session cookie. Client calls must use the configured Axios instance from `src/lib/axios`.

This contract documents the category catalog changes for the existing expense API. Existing installment behavior from the prior feature remains valid.

## GET `/api/budget/expenses`

Returns expenses for the selected month. Existing fields remain, with additional category catalog metadata when available.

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
      "category": "Supermercado",
      "category_slug": "groceries",
      "category_pillar": "necessary",
      "category_spanish_name": "Supermercado",
      "is_outside_catalog": false,
      "spent_at": "2026-12-10",
      "notes": null,
      "created_at": "2026-12-10T16:30:00.000Z",
      "installment_group_id": null,
      "installment_number": null,
      "installment_total": null,
      "installment_total_amount": null,
      "installment_start_date": null,
      "installment_end_date": null
    },
    {
      "id": "e4e1a70c-2042-43fc-af6e-f6c2ef3a7162",
      "user_id": "0a9958cc-3b72-4c69-8e2b-9583658b03f1",
      "description": "Gasto histórico",
      "amount": 500,
      "category": "Categoría antigua",
      "category_slug": null,
      "category_pillar": null,
      "category_spanish_name": "Categoría antigua",
      "is_outside_catalog": true,
      "outside_catalog_message": "Esta categoría está fuera del catálogo predeterminado.",
      "spent_at": "2026-12-09",
      "notes": null,
      "created_at": "2026-12-09T16:30:00.000Z",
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

Creates an expense using a default catalog category slug. The server derives the stored Spanish category label and pillar from the catalog.

### Request Body: Single Expense

```json
{
  "description": "Compra semanal",
  "amount": 1800,
  "category_slug": "groceries",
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
  "category_slug": "travel-vacations",
  "spent_at": "2026-12-10",
  "notes": null,
  "is_installment": true,
  "installment_count": 6
}
```

### Validation Rules

- `category_slug` is required for new default-catalog expenses.
- `category_slug` must match a default category slug from `GET /api/budget/categories`.
- The server sets `category` to the selected category's Spanish name for compatibility.
- Existing amount/date/installment validation still applies.

### Success Response

Status: `201`

```json
{
  "data": {
    "id": "9f7c3ac0-bec9-4936-b5fb-1817e1d891af",
    "description": "Compra semanal",
    "amount": 1800,
    "category": "Supermercado",
    "category_slug": "groceries",
    "category_pillar": "necessary",
    "is_outside_catalog": false,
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

Updates an existing expense. Users can reclassify an outside-catalog expense by sending a valid `category_slug`.

### Request Body: Reclassify Existing Expense

```json
{
  "category_slug": "miscellaneous"
}
```

### Behavior

- If `category_slug` is provided, it must be a valid default category slug.
- When a valid `category_slug` is provided, the server updates `category` to the default Spanish name.
- If `category_slug` is omitted, the existing category value is preserved.
- The route remains user-scoped and must not update another user's expense.

### Success Response

Status: `200`

```json
{
  "data": {
    "id": "e4e1a70c-2042-43fc-af6e-f6c2ef3a7162",
    "description": "Gasto histórico",
    "amount": 500,
    "category": "Misceláneos",
    "category_slug": "miscellaneous",
    "category_pillar": "leisure",
    "is_outside_catalog": false,
    "spent_at": "2026-12-09"
  }
}
```

### Error Responses

- `401`: `{ "error": "Unauthorized" }`
- `404`: `{ "error": "Expense not found" }`
- `422`: `{ "error": ["Selecciona una categoría válida"] }`
- `500`: `{ "error": "Internal server error" }`

## Outside-Catalog Display Requirement

When an expense has no default category mapping, UI must show Spanish helper copy equivalent to:

`Esta categoría está fuera del catálogo predeterminado. Reclasifícala para incluirla en un pilar.`
