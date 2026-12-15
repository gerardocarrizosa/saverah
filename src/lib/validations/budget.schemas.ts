import * as Yup from 'yup';

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const monthSchema = Yup.string()
  .matches(MONTH_REGEX, 'El mes debe tener formato YYYY-MM')
  .required('El mes es requerido');

export const categoryIdSchema = Yup.string()
  .transform((value) => (value === '' ? undefined : value))
  .matches(UUID_REGEX, 'Selecciona una categoría válida');

export const requiredCategoryIdSchema = categoryIdSchema.required('Selecciona una categoría válida');

const percentageSchema = Yup.number()
  .typeError('Ingresa un porcentaje válido')
  .required('El porcentaje es requerido')
  .min(0, 'El porcentaje no puede ser negativo')
  .max(100, 'El porcentaje no puede ser mayor a 100');

export const pillarAllocationSchema = Yup.object({
  necessary_percentage: percentageSchema,
  investments_percentage: percentageSchema,
  savings_percentage: percentageSchema,
  leisure_percentage: percentageSchema,
}).test(
  'total-is-100',
  'El total de los porcentajes debe ser exactamente 100%.',
  function (value) {
    if (!value) return false;
    const totalCents = [
      value.necessary_percentage,
      value.investments_percentage,
      value.savings_percentage,
      value.leisure_percentage,
    ].reduce((sum, percentage) => sum + Math.round(Number(percentage ?? 0) * 100), 0);

    return totalCents === 10000
      || this.createError({
        path: 'leisure_percentage',
        message: 'El total de los porcentajes debe ser exactamente 100%.',
      });
  },
);

export const createIncomeSchema = Yup.object({
  income_source_id: categoryIdSchema.nullable().optional(),
  source: Yup.string()
    .required('La fuente es requerida')
    .max(100, 'Máximo 100 caracteres'),
  type: Yup.string()
    .oneOf(['steady', 'variable', 'other'])
    .required('El tipo es requerido'),
  amount: Yup.number()
    .required('El monto es requerido')
    .positive('Debe ser un número positivo'),
  received_at: Yup.date().required('La fecha es requerida'),
  notes: Yup.string().optional().max(500),
});

export const incomeSourceFrequencySchema = Yup.string()
  .oneOf(['weekly', 'fortnightly', 'twice_monthly', 'monthly', 'custom'])
  .required('La frecuencia es requerida');

export const createIncomeSourceSchema = Yup.object({
  source: Yup.string()
    .required('La fuente es requerida')
    .max(100, 'Máximo 100 caracteres'),
  type: Yup.string()
    .oneOf(['steady', 'variable', 'other'])
    .required('El tipo es requerido'),
  amount: Yup.number()
    .required('El monto es requerido')
    .positive('Debe ser un número positivo'),
  frequency: incomeSourceFrequencySchema,
  is_active: Yup.boolean().optional().default(true),
  notes: Yup.string().optional().max(500),
});

export const createExpenseSchema = Yup.object({
  description: Yup.string()
    .required('La descripción es requerida')
    .max(200, 'Máximo 200 caracteres'),
  amount: Yup.number()
    .required('El monto es requerido')
    .positive('Debe ser un número positivo'),
  category_id: requiredCategoryIdSchema,
  spent_at: Yup.date().required('La fecha es requerida'),
  notes: Yup.string().optional().max(500),
  is_installment: Yup.boolean().optional().default(false),
  installment_count: Yup.number()
    .nullable()
    .transform((value, originalValue) =>
      originalValue === '' || originalValue === undefined ? null : value,
    )
    .integer('La cantidad de cuotas debe ser un número entero mayor o igual a 2')
    .when('is_installment', {
      is: true,
      then: (schema) =>
        schema
          .required('La cantidad de cuotas debe ser un número entero mayor o igual a 2')
          .min(2, 'La cantidad de cuotas debe ser un número entero mayor o igual a 2'),
      otherwise: (schema) =>
        schema.test(
          'single-expense-installment-count',
          'La cantidad de cuotas debe ser un número entero mayor o igual a 2',
          (value) => value == null || value === 1,
        ),
    }),
});

export const updateExpenseSchema = createExpenseSchema.partial().shape({
  category_id: categoryIdSchema.optional(),
});

export const updateIncomeSchema = createIncomeSchema.partial();

export const updateIncomeSourceSchema = createIncomeSourceSchema.partial();

export const budgetLimitSchema = Yup.object({
  category: Yup.string().required('La categoría es requerida'),
  monthly_limit: Yup.number()
    .required('El límite es requerido')
    .positive('Debe ser un número positivo'),
});

export const expenseCategoryMigrationSchema = Yup.object({
  mappings: Yup.array()
    .of(
      Yup.object({
        expense_id: requiredCategoryIdSchema,
        category_id: requiredCategoryIdSchema,
      }),
    )
    .min(1, 'Selecciona al menos una categoría para migrar')
    .required('Selecciona al menos una categoría para migrar'),
});

export type CreateIncomeInput = Yup.InferType<typeof createIncomeSchema>;

export type CreateIncomeSourceInput = Yup.InferType<typeof createIncomeSourceSchema>;

export type CreateExpenseInput = Yup.InferType<typeof createExpenseSchema>;

export type UpdateExpenseInput = Yup.InferType<typeof updateExpenseSchema>;

export type UpdateIncomeInput = Yup.InferType<typeof updateIncomeSchema>;

export type UpdateIncomeSourceInput = Yup.InferType<typeof updateIncomeSourceSchema>;

export type BudgetLimitInput = Yup.InferType<typeof budgetLimitSchema>;

export type PillarAllocationInput = Yup.InferType<typeof pillarAllocationSchema>;

export type ExpenseCategoryMigrationInput = Yup.InferType<typeof expenseCategoryMigrationSchema>;
