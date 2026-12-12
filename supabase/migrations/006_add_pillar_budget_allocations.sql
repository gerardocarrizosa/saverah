CREATE TABLE IF NOT EXISTS budget_pillar_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  month TEXT NOT NULL,
  necessary_percentage NUMERIC(5, 2) NOT NULL,
  investments_percentage NUMERIC(5, 2) NOT NULL,
  savings_percentage NUMERIC(5, 2) NOT NULL,
  leisure_percentage NUMERIC(5, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  CONSTRAINT budget_pillar_allocations_month_check
    CHECK (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  CONSTRAINT budget_pillar_allocations_percentage_range_check
    CHECK (
      necessary_percentage BETWEEN 0 AND 100
      AND investments_percentage BETWEEN 0 AND 100
      AND savings_percentage BETWEEN 0 AND 100
      AND leisure_percentage BETWEEN 0 AND 100
    ),
  CONSTRAINT budget_pillar_allocations_total_check
    CHECK (
      necessary_percentage
      + investments_percentage
      + savings_percentage
      + leisure_percentage = 100
    ),
  CONSTRAINT budget_pillar_allocations_user_month_unique UNIQUE (user_id, month)
);

CREATE TABLE IF NOT EXISTS budget_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  spanish_name TEXT NOT NULL,
  english_name TEXT NOT NULL,
  pillar TEXT NOT NULL CHECK (pillar IN ('necessary', 'investments', 'savings', 'leisure')),
  color TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,

  CONSTRAINT budget_categories_ownership_check CHECK (
    (is_default = true AND user_id IS NULL)
    OR
    (is_default = false AND user_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_budget_pillar_allocations_user_month
  ON budget_pillar_allocations(user_id, month);

CREATE UNIQUE INDEX IF NOT EXISTS budget_categories_default_slug_unique
  ON budget_categories(slug)
  WHERE user_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS budget_categories_user_slug_unique
  ON budget_categories(user_id, slug)
  WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_budget_categories_user_id
  ON budget_categories(user_id);

CREATE INDEX IF NOT EXISTS idx_budget_categories_pillar
  ON budget_categories(pillar);

INSERT INTO budget_categories (user_id, slug, spanish_name, english_name, pillar, color, is_default)
VALUES
  (NULL, 'housing', 'Vivienda', 'Housing', 'necessary', '#0f766e', true),
  (NULL, 'utilities', 'Servicios públicos', 'Utilities', 'necessary', '#0d9488', true),
  (NULL, 'internet-phone', 'Internet y teléfono', 'Internet & Phone', 'necessary', '#14b8a6', true),
  (NULL, 'groceries', 'Supermercado', 'Groceries', 'necessary', '#2dd4bf', true),
  (NULL, 'transportation', 'Transporte', 'Transportation', 'necessary', '#115e59', true),
  (NULL, 'healthcare', 'Salud', 'Healthcare', 'necessary', '#047857', true),
  (NULL, 'insurance', 'Seguros', 'Insurance', 'necessary', '#059669', true),
  (NULL, 'debt-obligations', 'Obligaciones de deuda', 'Debt Obligations', 'necessary', '#10b981', true),
  (NULL, 'household', 'Hogar', 'Household', 'necessary', '#134e4a', true),
  (NULL, 'personal-care', 'Cuidado personal', 'Personal Care', 'necessary', '#0f766e', true),
  (NULL, 'family-obligations', 'Obligaciones familiares', 'Family Obligations', 'necessary', '#0d9488', true),
  (NULL, 'taxes', 'Impuestos', 'Taxes', 'necessary', '#14b8a6', true),
  (NULL, 'education', 'Educación', 'Education', 'necessary', '#2dd4bf', true),
  (NULL, 'pets', 'Mascotas', 'Pets', 'necessary', '#115e59', true),
  (NULL, 'banking-fees', 'Bancos y comisiones', 'Banking & Fees', 'necessary', '#047857', true),
  (NULL, 'emergency-repairs', 'Emergencias y reparaciones', 'Emergency / Repairs', 'necessary', '#059669', true),
  (NULL, 'investments', 'Inversiones', 'Investments', 'investments', '#7c3aed', true),
  (NULL, 'retirement', 'Retiro', 'Retirement', 'investments', '#8b5cf6', true),
  (NULL, 'emergency-fund', 'Fondo de emergencia', 'Emergency Fund', 'savings', '#2563eb', true),
  (NULL, 'savings-goals', 'Metas de ahorro', 'Savings Goals', 'savings', '#3b82f6', true),
  (NULL, 'extra-debt-payments', 'Pagos extra de deuda', 'Extra Debt Payments', 'savings', '#60a5fa', true),
  (NULL, 'restaurants-dining', 'Restaurantes y comidas', 'Restaurants & Dining', 'leisure', '#f59e0b', true),
  (NULL, 'entertainment', 'Entretenimiento', 'Entertainment', 'leisure', '#fb923c', true),
  (NULL, 'subscriptions', 'Suscripciones', 'Subscriptions', 'leisure', '#f97316', true),
  (NULL, 'shopping', 'Compras', 'Shopping', 'leisure', '#ea580c', true),
  (NULL, 'hobbies', 'Pasatiempos', 'Hobbies', 'leisure', '#c2410c', true),
  (NULL, 'travel-vacations', 'Viajes y vacaciones', 'Travel & Vacations', 'leisure', '#fdba74', true),
  (NULL, 'fitness-wellness', 'Fitness y bienestar', 'Fitness & Wellness', 'leisure', '#f59e0b', true),
  (NULL, 'personal-development', 'Desarrollo personal', 'Personal Development', 'leisure', '#fb923c', true),
  (NULL, 'social-activities', 'Actividades sociales', 'Social Activities', 'leisure', '#f97316', true),
  (NULL, 'miscellaneous', 'Misceláneos', 'Miscellaneous', 'leisure', '#ea580c', true),
  (NULL, 'gifts', 'Regalos', 'Gifts', 'leisure', '#c2410c', true),
  (NULL, 'donations', 'Donaciones', 'Donations', 'leisure', '#fdba74', true),
  (NULL, 'beauty-self-care', 'Belleza y autocuidado', 'Beauty & Self-care', 'leisure', '#f59e0b', true),
  (NULL, 'gaming', 'Videojuegos', 'Gaming', 'leisure', '#fb923c', true),
  (NULL, 'alcohol-nightlife', 'Alcohol y vida nocturna', 'Alcohol & Nightlife', 'leisure', '#f97316', true)
ON CONFLICT DO NOTHING;

ALTER TABLE expenses
  ADD COLUMN IF NOT EXISTS category_id UUID;

-- Keep legacy columns temporarily so existing data can be backfilled manually.
-- Once every existing row has category_id, make category_id NOT NULL and drop
-- expenses.category / expenses.category_slug in a follow-up migration.
ALTER TABLE expenses
  ALTER COLUMN category DROP NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'expenses_category_id_fkey'
      AND conrelid = 'expenses'::regclass
  ) THEN
    ALTER TABLE expenses
      ADD CONSTRAINT expenses_category_id_fkey
      FOREIGN KEY (category_id)
      REFERENCES budget_categories(id)
      ON DELETE RESTRICT;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_expenses_category_id
  ON expenses(category_id);

CREATE INDEX IF NOT EXISTS idx_expenses_user_spent_at_category_id
  ON expenses(user_id, spent_at, category_id);

DROP INDEX IF EXISTS idx_expenses_user_spent_at_category_slug;
DROP INDEX IF EXISTS idx_expenses_category;

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS budget_pillar_allocations_set_updated_at ON budget_pillar_allocations;
CREATE TRIGGER budget_pillar_allocations_set_updated_at
  BEFORE UPDATE ON budget_pillar_allocations
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS budget_categories_set_updated_at ON budget_categories;
CREATE TRIGGER budget_categories_set_updated_at
  BEFORE UPDATE ON budget_categories
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

ALTER TABLE budget_pillar_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users own their budget pillar allocations" ON budget_pillar_allocations;
CREATE POLICY "Users own their budget pillar allocations"
  ON budget_pillar_allocations
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can read default and own budget categories" ON budget_categories;
CREATE POLICY "Users can read default and own budget categories"
  ON budget_categories
  FOR SELECT
  USING (user_id IS NULL OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own custom budget categories" ON budget_categories;
CREATE POLICY "Users can create own custom budget categories"
  ON budget_categories
  FOR INSERT
  WITH CHECK (auth.uid() = user_id AND is_default = false);

DROP POLICY IF EXISTS "Users can update own custom budget categories" ON budget_categories;
CREATE POLICY "Users can update own custom budget categories"
  ON budget_categories
  FOR UPDATE
  USING (auth.uid() = user_id AND is_default = false)
  WITH CHECK (auth.uid() = user_id AND is_default = false);

DROP POLICY IF EXISTS "Users can delete own custom budget categories" ON budget_categories;
CREATE POLICY "Users can delete own custom budget categories"
  ON budget_categories
  FOR DELETE
  USING (auth.uid() = user_id AND is_default = false);
