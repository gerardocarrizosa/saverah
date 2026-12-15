export const BUDGET_PILLARS = [
  {
    slug: 'necessary',
    spanish_name: 'Gastos necesarios',
    english_name: 'Necessary expenses',
    description: 'Pagos indispensables para vivir y mantener tus obligaciones al día.',
    color: '#0f766e',
  },
  {
    slug: 'investments',
    spanish_name: 'Inversiones',
    english_name: 'Investments',
    description: 'Dinero destinado a crecer tu patrimonio a largo plazo.',
    color: '#7c3aed',
  },
  {
    slug: 'savings',
    spanish_name: 'Ahorros',
    english_name: 'Savings',
    description: 'Reservas para emergencias, metas y pagos futuros.',
    color: '#2563eb',
  },
  {
    slug: 'leisure',
    spanish_name: 'Ocio',
    english_name: 'Leisure',
    description: 'Gastos flexibles para disfrutar y mantener equilibrio.',
    color: '#f59e0b',
  },
] as const;

export const DEFAULT_BUDGET_CATEGORIES = [
  { slug: 'housing', spanish_name: 'Vivienda', english_name: 'Housing', pillar: 'necessary', color: '#0f766e', is_default: true },
  { slug: 'utilities', spanish_name: 'Servicios públicos', english_name: 'Utilities', pillar: 'necessary', color: '#0d9488', is_default: true },
  { slug: 'internet-phone', spanish_name: 'Internet y teléfono', english_name: 'Internet & Phone', pillar: 'necessary', color: '#14b8a6', is_default: true },
  { slug: 'groceries', spanish_name: 'Supermercado', english_name: 'Groceries', pillar: 'necessary', color: '#2dd4bf', is_default: true },
  { slug: 'transportation', spanish_name: 'Transporte', english_name: 'Transportation', pillar: 'necessary', color: '#115e59', is_default: true },
  { slug: 'healthcare', spanish_name: 'Salud', english_name: 'Healthcare', pillar: 'necessary', color: '#047857', is_default: true },
  { slug: 'insurance', spanish_name: 'Seguros', english_name: 'Insurance', pillar: 'necessary', color: '#059669', is_default: true },
  { slug: 'debt-obligations', spanish_name: 'Obligaciones de deuda', english_name: 'Debt Obligations', pillar: 'necessary', color: '#10b981', is_default: true },
  { slug: 'household', spanish_name: 'Hogar', english_name: 'Household', pillar: 'necessary', color: '#134e4a', is_default: true },
  { slug: 'personal-care', spanish_name: 'Cuidado personal', english_name: 'Personal Care', pillar: 'necessary', color: '#0f766e', is_default: true },
  { slug: 'family-obligations', spanish_name: 'Obligaciones familiares', english_name: 'Family Obligations', pillar: 'necessary', color: '#0d9488', is_default: true },
  { slug: 'taxes', spanish_name: 'Impuestos', english_name: 'Taxes', pillar: 'necessary', color: '#14b8a6', is_default: true },
  { slug: 'education', spanish_name: 'Educación', english_name: 'Education', pillar: 'necessary', color: '#2dd4bf', is_default: true },
  { slug: 'pets', spanish_name: 'Mascotas', english_name: 'Pets', pillar: 'necessary', color: '#115e59', is_default: true },
  { slug: 'banking-fees', spanish_name: 'Bancos y comisiones', english_name: 'Banking & Fees', pillar: 'necessary', color: '#047857', is_default: true },
  { slug: 'emergency-repairs', spanish_name: 'Emergencias y reparaciones', english_name: 'Emergency / Repairs', pillar: 'necessary', color: '#059669', is_default: true },
  { slug: 'investments', spanish_name: 'Inversiones', english_name: 'Investments', pillar: 'investments', color: '#7c3aed', is_default: true },
  { slug: 'retirement', spanish_name: 'Retiro', english_name: 'Retirement', pillar: 'investments', color: '#8b5cf6', is_default: true },
  { slug: 'emergency-fund', spanish_name: 'Fondo de emergencia', english_name: 'Emergency Fund', pillar: 'savings', color: '#2563eb', is_default: true },
  { slug: 'savings-goals', spanish_name: 'Metas de ahorro', english_name: 'Savings Goals', pillar: 'savings', color: '#3b82f6', is_default: true },
  { slug: 'extra-debt-payments', spanish_name: 'Pagos extra de deuda', english_name: 'Extra Debt Payments', pillar: 'savings', color: '#60a5fa', is_default: true },
  { slug: 'restaurants-dining', spanish_name: 'Restaurantes y comidas', english_name: 'Restaurants & Dining', pillar: 'leisure', color: '#f59e0b', is_default: true },
  { slug: 'entertainment', spanish_name: 'Entretenimiento', english_name: 'Entertainment', pillar: 'leisure', color: '#fb923c', is_default: true },
  { slug: 'subscriptions', spanish_name: 'Suscripciones', english_name: 'Subscriptions', pillar: 'leisure', color: '#f97316', is_default: true },
  { slug: 'shopping', spanish_name: 'Compras', english_name: 'Shopping', pillar: 'leisure', color: '#ea580c', is_default: true },
  { slug: 'hobbies', spanish_name: 'Pasatiempos', english_name: 'Hobbies', pillar: 'leisure', color: '#c2410c', is_default: true },
  { slug: 'travel-vacations', spanish_name: 'Viajes y vacaciones', english_name: 'Travel & Vacations', pillar: 'leisure', color: '#fdba74', is_default: true },
  { slug: 'fitness-wellness', spanish_name: 'Fitness y bienestar', english_name: 'Fitness & Wellness', pillar: 'leisure', color: '#f59e0b', is_default: true },
  { slug: 'personal-development', spanish_name: 'Desarrollo personal', english_name: 'Personal Development', pillar: 'leisure', color: '#fb923c', is_default: true },
  { slug: 'social-activities', spanish_name: 'Actividades sociales', english_name: 'Social Activities', pillar: 'leisure', color: '#f97316', is_default: true },
  { slug: 'miscellaneous', spanish_name: 'Misceláneos', english_name: 'Miscellaneous', pillar: 'leisure', color: '#ea580c', is_default: true },
  { slug: 'gifts', spanish_name: 'Regalos', english_name: 'Gifts', pillar: 'leisure', color: '#c2410c', is_default: true },
  { slug: 'donations', spanish_name: 'Donaciones', english_name: 'Donations', pillar: 'leisure', color: '#fdba74', is_default: true },
  { slug: 'beauty-self-care', spanish_name: 'Belleza y autocuidado', english_name: 'Beauty & Self-care', pillar: 'leisure', color: '#f59e0b', is_default: true },
  { slug: 'gaming', spanish_name: 'Videojuegos', english_name: 'Gaming', pillar: 'leisure', color: '#fb923c', is_default: true },
  { slug: 'alcohol-nightlife', spanish_name: 'Alcohol y vida nocturna', english_name: 'Alcohol & Nightlife', pillar: 'leisure', color: '#f97316', is_default: true },
] as const;

export const EXPENSE_CATEGORIES = DEFAULT_BUDGET_CATEGORIES.map(
  (category) => category.spanish_name,
) as [string, ...string[]];

export const ESSENTIAL_CATEGORIES = [
  'Despensa',
  'Vivienda',
  'Transporte',
  'Servicios',
  'Salud',
  'Educación',
] as const;

export const DISCRETIONARY_CATEGORIES = [
  'Alimentación',
  'Entretenimiento',
  'Ropa',
  'Tecnología',
  'Ahorro',
  'Otros',
] as const;

export const REMINDER_CATEGORIES = [
  'Tarjeta de Crédito',
  'Servicios',
  'Suscripción',
  'Alquiler',
  'Préstamo',
  'Seguro',
  'Impuestos',
  'Otros',
] as const;

export const INCOME_TYPES = [
  { value: 'steady', label: 'Fijo' },
  { value: 'variable', label: 'Variable' },
  { value: 'other', label: 'Otro' },
] as const;

export const INCOME_SOURCE_FREQUENCIES = [
  { value: 'weekly', label: 'Semanal' },
  { value: 'fortnightly', label: 'Quincenal' },
  { value: 'twice_monthly', label: 'Dos veces al mes' },
  { value: 'monthly', label: 'Mensual' },
  { value: 'custom', label: 'Personalizado' },
] as const;

export const RECURRENCE_TYPES = [
  { value: 'monthly', label: 'Mensual' },
  { value: 'yearly', label: 'Anual' },
  { value: 'weekly', label: 'Semanal' },
] as const;

export const APP_NAME = 'Saverah';

export const DEFAULT_CURRENCY_REGION = 'es-MX';

export const DEFAULT_CURRENCY = 'MXN';

export const CATEGORY_EMOJIS: Record<string, string> = {
  'Tarjeta de Crédito': '💳',
  Servicios: '⚡',
  Suscripción: '📱',
  Alquiler: '🏠',
  Préstamo: '📊',
  Seguro: '🛡️',
  Impuestos: '📄',
  Otros: '📦',
};
