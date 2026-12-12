# Contract: Budget Categories API

Base path: `/api/budget/categories`

All endpoints require an authenticated Supabase session cookie. Client calls must use the configured Axios instance from `src/lib/axios`.

## GET `/api/budget/categories`

Returns the fixed budget pillar catalog from application constants and the authenticated user's accessible category catalog from `budget_categories`. Accessible categories include global/default rows (`user_id` null) and any user-owned custom rows.

### Success Response

Status: `200`

```json
{
  "data": {
    "pillars": [
      {
        "slug": "necessary",
        "spanish_name": "Gastos necesarios",
        "english_name": "Necessary expenses",
        "description": "Pagos indispensables para vivir y mantener tus obligaciones al día.",
        "color": "#0f766e"
      },
      {
        "slug": "investments",
        "spanish_name": "Inversiones",
        "english_name": "Investments",
        "description": "Dinero destinado a crecer tu patrimonio a largo plazo.",
        "color": "#7c3aed"
      },
      {
        "slug": "savings",
        "spanish_name": "Ahorros",
        "english_name": "Savings",
        "description": "Reservas para emergencias, metas y pagos futuros.",
        "color": "#2563eb"
      },
      {
        "slug": "leisure",
        "spanish_name": "Ocio",
        "english_name": "Leisure",
        "description": "Gastos flexibles para disfrutar y mantener equilibrio.",
        "color": "#f59e0b"
      }
    ],
    "categories": [
      {
        "id": "25f9c6ec-3831-4438-a571-2a9bb8fc2e8f",
        "user_id": null,
        "slug": "housing",
        "spanish_name": "Vivienda",
        "english_name": "Housing",
        "pillar": "necessary",
        "color": "#0f766e",
        "is_default": true,
        "created_at": "1970-01-01T00:00:00.000Z",
        "updated_at": "1970-01-01T00:00:00.000Z"
      },
      {
        "id": "8d4c0ef6-ecad-4c69-8156-a7ce3252d5a3",
        "user_id": null,
        "slug": "groceries",
        "spanish_name": "Supermercado",
        "english_name": "Groceries",
        "pillar": "necessary",
        "color": "#2dd4bf",
        "is_default": true,
        "created_at": "1970-01-01T00:00:00.000Z",
        "updated_at": "1970-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

The example above is abbreviated. The actual response includes the seeded global categories plus any accessible user-owned categories.

### Ordering

- Pillars are returned in this order: `necessary`, `investments`, `savings`, `leisure`.
- Categories are ordered by default status, pillar, and Spanish name in the current data-access implementation.

### Error Responses

- `401`: `{ "error": "Unauthorized" }`
- `500`: `{ "error": "Internal server error" }`

## Category Selector Requirements

- Display `spanish_name` to users.
- Use `id` as the stable form value for category selectors.
- Visually group or label categories by pillar using each pillar's Spanish name.
- The selector must load category data through `/api/budget/categories` using Axios on client components.
