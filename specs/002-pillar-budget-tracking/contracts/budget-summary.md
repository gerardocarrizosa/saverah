# Contract: Budget Summary API

Base path: `/api/budget/summary`

All endpoints require an authenticated Supabase session cookie. Client calls must use the configured Axios instance from `src/lib/axios`.

## GET `/api/budget/summary`

Returns income, expenses, balance, saved pillar allocation, pillar target comparisons, category breakdowns, and existing category warning states for the selected month. Expense rollups use joined `budget_categories` rows through `expenses.category_id`.

### Query Parameters

| Name | Required | Description |
| --- | --- | --- |
| `month` | No | Month to summarize in `YYYY-MM` format. Defaults to the current month. |

### Success Response

Status: `200`

```json
{
  "data": {
    "month": "2026-12",
    "total_income": 50000,
    "total_expenses": 26750,
    "balance": 23250,
    "allocation": {
      "id": "e0d4d384-9d62-4a60-8e73-77c0fc6cf892",
      "necessary_percentage": 50,
      "investments_percentage": 15,
      "savings_percentage": 20,
      "leisure_percentage": 15,
      "created_at": "2026-12-11T18:00:00.000Z",
      "updated_at": "2026-12-11T18:03:00.000Z"
    },
    "pillars": [
      {
        "pillar": "necessary",
        "spanish_name": "Gastos necesarios",
        "percentage": 50,
        "target_amount": 25000,
        "actual_amount": 22400,
        "remaining_amount": 2600,
        "target_usage_percentage": 89.6,
        "status": "warning",
        "categories": [
          {
            "category_id": "8d4c0ef6-ecad-4c69-8156-a7ce3252d5a3",
            "category": "Supermercado",
            "pillar": "necessary",
            "spanish_name": "Supermercado",
            "english_name": "Groceries",
            "color": "#2dd4bf",
            "spent": 8200,
            "limit": null,
            "percentage": null,
            "status": "ok",
            "is_default": true
          },
          {
            "category_id": "25f9c6ec-3831-4438-a571-2a9bb8fc2e8f",
            "category": "Vivienda",
            "pillar": "necessary",
            "spanish_name": "Vivienda",
            "english_name": "Housing",
            "color": "#0f766e",
            "spent": 14200,
            "limit": null,
            "percentage": null,
            "status": "ok",
            "is_default": true
          }
        ]
      },
      {
        "pillar": "investments",
        "spanish_name": "Inversiones",
        "percentage": 15,
        "target_amount": 7500,
        "actual_amount": 2500,
        "remaining_amount": 5000,
        "target_usage_percentage": 33.33,
        "status": "ok",
        "categories": []
      },
      {
        "pillar": "savings",
        "spanish_name": "Ahorros",
        "percentage": 20,
        "target_amount": 10000,
        "actual_amount": 0,
        "remaining_amount": 10000,
        "target_usage_percentage": 0,
        "status": "ok",
        "categories": []
      },
      {
        "pillar": "leisure",
        "spanish_name": "Ocio",
        "percentage": 15,
        "target_amount": 7500,
        "actual_amount": 1850,
        "remaining_amount": 5650,
        "target_usage_percentage": 24.67,
        "status": "ok",
        "categories": []
      }
    ],
    "categories": [
      {
        "category_id": "8d4c0ef6-ecad-4c69-8156-a7ce3252d5a3",
        "category": "Supermercado",
        "pillar": "necessary",
        "spanish_name": "Supermercado",
        "english_name": "Groceries",
        "color": "#2dd4bf",
        "spent": 8200,
        "limit": null,
        "percentage": null,
        "status": "ok",
        "is_default": true
      }
    ]
  }
}
```

### Missing Allocation Behavior

If no persistent allocation exists for the user:

- `allocation` is `null`.
- Each pillar returns `percentage`, `target_amount`, `remaining_amount`, and `target_usage_percentage` as `null`.
- Each pillar still returns `actual_amount` and category breakdowns.
- Each pillar `status` is `no-allocation`.

### No Income Behavior

If allocation exists but monthly income totals `0`:

- Each pillar returns its saved `percentage`.
- `target_amount`, `remaining_amount`, and `target_usage_percentage` are `null`.
- Each pillar still returns `actual_amount` and category breakdowns.
- Each pillar `status` is `no-income`.

### Pillar Status Rules

- `no-allocation`: no persistent allocation exists for the user.
- `no-income`: allocation exists but target monetary amounts are unavailable because monthly income is zero or missing.
- `ok`: actual spending is below 80% of target.
- `warning`: actual spending is greater than or equal to 80% and below 100% of target.
- `exceeded`: actual spending is greater than or equal to 100% of target.

### Existing Category Warning Rules

Category `status` remains based on `budget_limits` matched by the Spanish category name:

- `ok`: no limit exists, or monthly spent is below 80% of limit.
- `warning`: monthly spent is greater than or equal to 80% and below 100% of limit.
- `exceeded`: monthly spent is greater than or equal to 100% of limit.

### Error Responses

- `401`: `{ "error": "Unauthorized" }`
- `422`: `{ "error": "El mes debe tener formato YYYY-MM" }`
- `500`: `{ "error": "Internal server error" }`
