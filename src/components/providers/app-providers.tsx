"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";
import { Toaster, toast } from "sonner";

export interface CompareSelectionItem {
  id: string;
  name: string;
  categoryId: string;
  categorySlug: string;
}

interface CompareContextValue {
  items: CompareSelectionItem[];
  addPolicy: (item: CompareSelectionItem) => void;
  removePolicy: (id: string) => void;
  clearCompare: () => void;
  isSelected: (id: string) => boolean;
}

const CompareContext = React.createContext<CompareContextValue | null>(null);
const STORAGE_KEY = "infoverse_compare_items_v1";

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<CompareSelectionItem[]>([]);

  React.useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const raw = window.sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setItems(parsed.slice(0, 4));
          }
        }
      } catch {
        // Ignore invalid session storage
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  React.useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addPolicy = React.useCallback((item: CompareSelectionItem) => {
    setItems((prev) => {
      if (prev.some((p) => p.id === item.id)) {
        toast.info(`${item.name} is already in your comparison list.`);
        return prev;
      }
      if (prev.length >= 4) {
        toast.warning("You can compare up to 4 policies at a time. Remove one first.");
        return prev;
      }
      if (prev.length > 0 && prev[0].categoryId !== item.categoryId) {
        toast.warning(
          `Compare only compatible policies in the same category (${prev[0].categorySlug}). Clear current list or switch category.`
        );
        return prev;
      }
      toast.success(`Added "${item.name}" to comparison.`);
      return [...prev, item];
    });
  }, []);

  const removePolicy = React.useCallback((id: string) => {
    setItems((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clearCompare = React.useCallback(() => {
    setItems([]);
  }, []);

  const isSelected = React.useCallback(
    (id: string) => items.some((p) => p.id === id),
    [items]
  );

  return (
    <CompareContext.Provider
      value={{ items, addPolicy, removePolicy, clearCompare, isSelected }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = React.useContext(CompareContext);
  if (!ctx) {
    throw new Error("useCompare must be used inside CompareProvider");
  }
  return ctx;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <CompareProvider>
        {children}
        <Toaster richColors position="top-right" />
      </CompareProvider>
    </ThemeProvider>
  );
}
