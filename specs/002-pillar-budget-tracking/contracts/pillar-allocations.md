# Contract: Pillar Allocations API

Base path: `/api/budget/pillar-allocations`

All endpoints require an authenticated Supabase session cookie. Client calls must use the configured Axios instance from `src/lib/axios`.

## GET `/api/budget/pillar-allocations`

Returns the authenticated user's saved four-pillar allocation for a selected month.

### Query Parameters

| Name | Required | Description |
| --- | --- | --- |
| `month` | No | Month in `YYYY-MM` format. Defaults to the current month. |

### Success Response: Allocation Exists

Status: `200`

```json
{
  "data": {
    "id": "e0d4d384-9d62-4a60-8e73-77c0fc6cf892",
    "month": "2026-12",
    "necessary_percentage": 50,
    "investments_percentage": 15,
    "savings_percentage": 20,
    "leisure_percentage": 15,
    "created_at": "2026-12-11T18:00:00.000Z",
    "updated_at": "2026-12-11T18:00:00.000Z"
  }
}
```

### Success Response: Allocation Missing

Status: `200`

```json
{
  "data": null
}
```

### Error Responses

- `401`: `{ "error": "Unauthorized" }`
- `422`: `{ "error": "El mes debe tener formato YYYY-MM" }`
- `500`: `{ "error": "Internal server error" }`

## PUT `/api/budget/pillar-allocations`

Creates or replaces the authenticated user's allocation for the selected month.

### Request Body

```json
{
  "month": "2026-12",
  "necessary_percentage": 50,
  "investments_percentage": 15,
  "savings_percentage": 20,
  "leisure_percentage": 15
}
```

### Validation Rules

- `month` is required and must use `YYYY-MM`.
- All four percentage fields are required.
- Percentages must be numeric, non-negative, and no greater than 100.
- The four percentages must total exactly 100 using the accepted decimal precision.
- The API ignores client-supplied user identifiers.

### Success Response

Status: `200`

```json
{
  "data": {
    "id": "e0d4d384-9d62-4a60-8e73-77c0fc6cf892",
    "month": "2026-12",
    "necessary_percentage": 50,
    "investments_percentage": 15,
    "savings_percentage": 20,
    "leisure_percentage": 15,
    "created_at": "2026-12-11T18:00:00.000Z",
    "updated_at": "2026-12-11T18:03:00.000Z"
  }
}
```

### Error Responses

- `401`: `{ "error": "Unauthorized" }`
- `422`: `{ "error": ["El total de los porcentajes debe ser exactamente 100%"] }`
- `500`: `{ "error": "Internal server error" }`

## UI Copy Requirements

- Save button: `Guardar asignación`
- Missing allocation prompt: `Crea una asignación mensual para comparar tus pilares.`
- Total validation: `El total de los porcentajes debe ser exactamente 100%.`
- Field labels: `Gastos necesarios`, `Inversiones`, `Ahorros`, `Ocio`
