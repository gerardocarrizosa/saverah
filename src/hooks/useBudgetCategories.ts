'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/axios';
import type { BudgetCategoriesResponse } from '@/types/budget.types';
import { BUDGET_PILLARS } from '@/config/constants';

export function useBudgetCategories() {
  const [catalog, setCatalog] = useState<BudgetCategoriesResponse>({
    pillars: [...BUDGET_PILLARS],
    categories: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    api
      .get<{ data: BudgetCategoriesResponse }>('/budget/categories')
      .then((res) => {
        if (mounted) setCatalog(res.data.data);
      })
      .catch((err: unknown) => {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Error al cargar categorías');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return { ...catalog, loading, error };
}
