CREATE TABLE IF NOT EXISTS income_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  source TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('steady', 'variable', 'other')),
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'fortnightly', 'twice_monthly', 'monthly', 'custom')),
  is_active BOOLEAN DEFAULT true NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
);

ALTER TABLE income
  ADD COLUMN IF NOT EXISTS income_source_id UUID REFERENCES income_sources(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_income_income_source_id
  ON income(income_source_id);

ALTER TABLE income_sources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users own their income sources" ON income_sources
  FOR ALL USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS income_sources_set_updated_at ON income_sources;
CREATE TRIGGER income_sources_set_updated_at
  BEFORE UPDATE ON income_sources
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();
