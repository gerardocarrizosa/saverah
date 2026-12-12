# Contract: Budget Categories API

Base path: `/api/budget/categories`

All endpoints require an authenticated Supabase session cookie. Client calls must use the configured Axios instance from `src/lib/axios`.

## GET `/api/budget/categories`

Returns the global default budget pillar and category catalog. The catalog is the source for expense category selectors and category-to-pillar rollups.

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
        "color": "#0f766e"
      },
      {
        "slug": "investments",
        "spanish_name": "Inversiones",
        "english_name": "Investments",
        "color": "#7c3aed"
      },
      {
        "slug": "savings",
        "spanish_name": "Ahorros",
        "english_name": "Savings",
        "color": "#2563eb"
      },
      {
        "slug": "leisure",
        "spanish_name": "Ocio",
        "english_name": "Leisure",
        "color": "#f59e0b"
      }
    ],
    "categories": [
      {
        "slug": "housing",
        "spanish_name": "Vivienda",
        "english_name": "Housing",
        "pillar": "necessary",
        "color": "#0f766e",
        "is_default": true
      },
      {
        "slug": "groceries",
        "spanish_name": "Supermercado",
        "english_name": "Groceries",
        "pillar": "necessary",
        "color": "#2dd4bf",
        "is_default": true
      },
      {
        "slug": "restaurants-dining",
        "spanish_name": "Restaurantes y comidas",
        "english_name": "Restaurants & Dining",
        "pillar": "leisure",
        "color": "#f59e0b",
        "is_default": true
      },
      {
        "slug": "emergency-fund",
        "spanish_name": "Fondo de emergencia",
        "english_name": "Emergency Fund",
        "pillar": "savings",
        "color": "#2563eb",
        "is_default": true
      },
      {
        "slug": "investments",
        "spanish_name": "Inversiones",
        "english_name": "Investments",
        "pillar": "investments",
        "color": "#7c3aed",
        "is_default": true
      }
    ]
  }
}
```

The example above is abbreviated. The actual response must include all default categories listed in [data-model.md](../data-model.md#default-catalog).

### Ordering

- Pillars should be returned in this order: `necessary`, `investments`, `savings`, `leisure`.
- Categories should be grouped by pillar in the specification order, and then returned in the order listed in the default catalog.

### Error Responses

- `401`: `{ "error": "Unauthorized" }`
- `500`: `{ "error": "Internal server error" }`

## Category Selector Requirements

- Display `spanish_name` to users.
- Use `slug` as the stable form value for default categories.
- Visually group or label categories by pillar using each pillar's Spanish name.
- Do not create duplicate choices for old category labels; old values appear only when viewing/editing existing outside-catalog expenses.
