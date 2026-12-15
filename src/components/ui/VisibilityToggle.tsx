"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const AMOUNT_VISIBILITY_STORAGE_KEY = "dashboardStatsVisible";

interface VisibilityToggleProps {
  className?: string;
  iconClassName?: string;
  showLabel?: boolean;
}

export function VisibilityToggle({
  // className = "rounded-full p-1 text-base-content/40 transition-colors hover:text-base-content",
  className = "btn btn-circle",
  iconClassName = "h-4 w-4",
  showLabel = false,
}: VisibilityToggleProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(AMOUNT_VISIBILITY_STORAGE_KEY);
    if (saved !== null) {
      setIsVisible(saved === "true");
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === AMOUNT_VISIBILITY_STORAGE_KEY && e.newValue !== null) {
        setIsVisible(e.newValue === "true");
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const toggleVisibility = () => {
    const next = !isVisible;

    setIsVisible(next);
    localStorage.setItem(AMOUNT_VISIBILITY_STORAGE_KEY, String(next));
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: AMOUNT_VISIBILITY_STORAGE_KEY,
        newValue: String(next),
      }),
    );
  };

  const label = isVisible ? "Ocultar montos" : "Mostrar montos";

  return (
    <button
      type="button"
      onClick={toggleVisibility}
      className={className}
      aria-label={label}
      title={label}
    >
      {showLabel && <span>{label}</span>}
      {isVisible ? (
        <EyeOff className={iconClassName} />
      ) : (
        <Eye className={iconClassName} />
      )}
    </button>
  );
}
