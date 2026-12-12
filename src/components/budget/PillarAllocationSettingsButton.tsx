'use client';

import { useId, useState } from 'react';
import { Settings2, X } from 'lucide-react';
import { AllocationForm } from '@/components/budget/AllocationForm';
import type { PillarAllocation } from '@/types/budget.types';

type PillarAllocationSettingsButtonProps = {
  initialAllocation: PillarAllocation | null;
};

export function PillarAllocationSettingsButton({
  initialAllocation,
}: PillarAllocationSettingsButtonProps) {
  const titleId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [allocation, setAllocation] = useState(initialAllocation);

  return (
    <>
      <button
        type="button"
        className="inline-flex items-center justify-center gap-2 rounded-full bg-base-300 px-4 py-2 text-xs font-bold text-base-content/70 transition-colors hover:text-base-content"
        onClick={() => setIsOpen(true)}
      >
        <Settings2 className="h-3.5 w-3.5" />
        Configurar pilares
      </button>

      {isOpen && (
        <div
          aria-labelledby={titleId}
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-neutral/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
        >
          <div className="max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-base-100 p-6 shadow-2xl sm:max-w-4xl sm:rounded-3xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary">
                  Ajustes de presupuesto
                </p>
                <h2
                  id={titleId}
                  className="mt-1 font-[family-name:var(--font-headline)] text-2xl font-bold tracking-tight"
                >
                  Configurar pilares
                </h2>
                <p className="mt-2 text-sm text-base-content/60">
                  {allocation
                    ? 'Ajusta tu asignación mensual cuando quieras cambiar tus objetivos.'
                    : 'Define una asignación opcional para comparar tus pilares cada mes.'}
                </p>
              </div>
              <button
                type="button"
                className="rounded-full bg-base-200 p-2 text-base-content/60 transition-colors hover:text-base-content"
                aria-label="Cerrar configuración de pilares"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <AllocationForm
              initialAllocation={allocation}
              onSaved={setAllocation}
            />
          </div>
        </div>
      )}
    </>
  );
}
