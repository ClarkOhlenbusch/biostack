"use client";

import { useCallback, useEffect, useState } from "react";
import type { Compound, Shelf } from "@/lib/types";
import { DEFAULT_SHELF_CAPACITY } from "@/lib/types";

const COMPOUNDS_KEY = "biostack-compounds";
const SHELVES_KEY = "biostack-shelves";

function uid(): string {
  return crypto.randomUUID();
}

function loadJSON<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function useStack() {
  const [shelves, setShelves] = useState<Shelf[]>([]);
  const [compounds, setCompounds] = useState<Compound[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let loadedShelves = loadJSON<Shelf[]>(SHELVES_KEY) ?? [];
    let loadedCompounds = loadJSON<Compound[]>(COMPOUNDS_KEY) ?? [];

    if (loadedShelves.length === 0) {
      const defaultShelf: Shelf = {
        id: uid(),
        name: "Daily",
        capacity: Math.max(DEFAULT_SHELF_CAPACITY, loadedCompounds.length),
      };
      loadedShelves = [defaultShelf];
      loadedCompounds = loadedCompounds.map((c) => ({
        ...c,
        shelfId: c.shelfId ?? defaultShelf.id,
      }));
    } else {
      const ids = new Set(loadedShelves.map((s) => s.id));
      const fallback = loadedShelves[0].id;
      loadedCompounds = loadedCompounds.map((c) => ({
        ...c,
        shelfId: c.shelfId && ids.has(c.shelfId) ? c.shelfId : fallback,
      }));
    }

    setShelves(loadedShelves);
    setCompounds(loadedCompounds);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(SHELVES_KEY, JSON.stringify(shelves));
  }, [shelves, hydrated]);

  useEffect(() => {
    if (hydrated) localStorage.setItem(COMPOUNDS_KEY, JSON.stringify(compounds));
  }, [compounds, hydrated]);

  const addCompound = useCallback(
    (compound: Omit<Compound, "id" | "createdAt">) => {
      const entry: Compound = {
        ...compound,
        id: uid(),
        createdAt: new Date().toISOString(),
      };
      setCompounds((prev) => [...prev, entry]);
    },
    []
  );

  const updateCompound = useCallback((id: string, updates: Partial<Compound>) => {
    setCompounds((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  }, []);

  const removeCompound = useCallback((id: string) => {
    setCompounds((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const reorderCompounds = useCallback((next: Compound[]) => {
    setCompounds(next);
  }, []);

  const addShelf = useCallback((name: string, capacity: number) => {
    const shelf: Shelf = { id: uid(), name, capacity };
    setShelves((prev) => [...prev, shelf]);
    return shelf;
  }, []);

  const updateShelf = useCallback(
    (id: string, updates: Partial<Omit<Shelf, "id">>) => {
      setShelves((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
      );
    },
    []
  );

  const removeShelf = useCallback((id: string) => {
    setShelves((prev) => prev.filter((s) => s.id !== id));
    setCompounds((prev) => prev.filter((c) => c.shelfId !== id));
  }, []);

  const moveShelf = useCallback((id: string, direction: "up" | "down") => {
    setShelves((prev) => {
      const index = prev.findIndex((s) => s.id === id);
      if (index === -1) return prev;
      const target = direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }, []);

  return {
    shelves,
    compounds,
    hydrated,
    addCompound,
    updateCompound,
    removeCompound,
    reorderCompounds,
    addShelf,
    updateShelf,
    removeShelf,
    moveShelf,
  };
}
