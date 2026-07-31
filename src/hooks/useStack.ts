"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import type { Compound, Shelf } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import {
  compoundSortUpdates,
  ensureDefaultShelf,
  fetchStack,
  migrateLocalStorageIfNeeded,
  shelfSortUpdates,
} from "@/lib/stackDb";

export function useStack() {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [shelves, setShelves] = useState<Shelf[]>([]);
  const [compounds, setCompounds] = useState<Compound[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (!user) {
      setShelves([]);
      setCompounds([]);
      setHydrated(true);
      return;
    }

    const userId = user.id;
    let cancelled = false;

    async function load() {
      setHydrated(false);
      try {
        await ensureDefaultShelf(supabase, userId);
        await migrateLocalStorageIfNeeded(supabase, userId);
        const stack = await fetchStack(supabase, userId);
        if (!cancelled) {
          setShelves(stack.shelves);
          setCompounds(stack.compounds);
        }
      } finally {
        if (!cancelled) setHydrated(true);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user, supabase]);

  const addCompound = useCallback(
    (compound: Omit<Compound, "id" | "createdAt">) => {
      if (!user) return;

      const sortOrder = compounds.filter((c) => c.shelfId === compound.shelfId)
        .length;
      const entry: Compound = {
        ...compound,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };

      setCompounds((prev) => [...prev, entry]);

      void supabase
        .from("compounds")
        .insert({
          id: entry.id,
          user_id: user.id,
          shelf_id: entry.shelfId,
          name: entry.name,
          dose: entry.dose,
          frequency: entry.frequency,
          total_volume: entry.totalVolume ?? null,
          source: entry.source ?? null,
          admin_type: entry.adminType,
          notes: entry.notes ?? null,
          sort_order: sortOrder,
          created_at: entry.createdAt,
        })
        .then(({ error }) => {
          if (error) console.error("Failed to add compound:", error.message);
        });
    },
    [user, supabase, compounds]
  );

  const updateCompound = useCallback(
    (id: string, updates: Partial<Compound>) => {
      if (!user) return;

      setCompounds((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
      );

      const row: Record<string, unknown> = {};
      if (updates.name !== undefined) row.name = updates.name;
      if (updates.dose !== undefined) row.dose = updates.dose;
      if (updates.frequency !== undefined) row.frequency = updates.frequency;
      if (updates.totalVolume !== undefined)
        row.total_volume = updates.totalVolume ?? null;
      if (updates.source !== undefined) row.source = updates.source ?? null;
      if (updates.adminType !== undefined) row.admin_type = updates.adminType;
      if (updates.notes !== undefined) row.notes = updates.notes ?? null;
      if (updates.shelfId !== undefined) row.shelf_id = updates.shelfId;

      void supabase
        .from("compounds")
        .update(row)
        .eq("id", id)
        .eq("user_id", user.id)
        .then(({ error }) => {
          if (error) console.error("Failed to update compound:", error.message);
        });
    },
    [user, supabase]
  );

  const removeCompound = useCallback(
    (id: string) => {
      if (!user) return;

      setCompounds((prev) => prev.filter((c) => c.id !== id));

      void supabase
        .from("compounds")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id)
        .then(({ error }) => {
          if (error) console.error("Failed to remove compound:", error.message);
        });
    },
    [user, supabase]
  );

  const reorderCompounds = useCallback(
    (next: Compound[]) => {
      if (!user) return;

      setCompounds(next);

      const updates = compoundSortUpdates(next, shelves);
      void Promise.all(
        updates.map(({ id, shelf_id, sort_order }) =>
          supabase
            .from("compounds")
            .update({ shelf_id, sort_order })
            .eq("id", id)
            .eq("user_id", user.id)
        )
      ).then((results) => {
        const error = results.find((r) => r.error)?.error;
        if (error) console.error("Failed to reorder compounds:", error.message);
      });
    },
    [user, supabase, shelves]
  );

  const addShelf = useCallback(
    (name: string, capacity: number) => {
      if (!user) return undefined;

      const sortOrder = shelves.length;
      const shelf: Shelf = {
        id: crypto.randomUUID(),
        name,
        capacity,
      };

      setShelves((prev) => [...prev, shelf]);

      void supabase
        .from("shelves")
        .insert({
          id: shelf.id,
          user_id: user.id,
          name: shelf.name,
          capacity: shelf.capacity,
          sort_order: sortOrder,
        })
        .then(({ error }) => {
          if (!error) return;
          setShelves((prev) => prev.filter((s) => s.id !== shelf.id));
          console.error("Failed to add shelf:", error.message);
        });

      return shelf;
    },
    [user, supabase, shelves.length]
  );

  const updateShelf = useCallback(
    (id: string, updates: Partial<Omit<Shelf, "id">>) => {
      if (!user) return;

      setShelves((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
      );

      void supabase
        .from("shelves")
        .update(updates)
        .eq("id", id)
        .eq("user_id", user.id)
        .then(({ error }) => {
          if (error) console.error("Failed to update shelf:", error.message);
        });
    },
    [user, supabase]
  );

  const removeShelf = useCallback(
    (id: string) => {
      if (!user) return;

      setShelves((prev) => prev.filter((s) => s.id !== id));
      setCompounds((prev) => prev.filter((c) => c.shelfId !== id));

      void supabase
        .from("shelves")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id)
        .then(({ error }) => {
          if (error) console.error("Failed to remove shelf:", error.message);
        });
    },
    [user, supabase]
  );

  const moveShelf = useCallback(
    (id: string, direction: "up" | "down") => {
      if (!user) return;

      setShelves((prev) => {
        const index = prev.findIndex((s) => s.id === id);
        if (index === -1) return prev;
        const target = direction === "up" ? index - 1 : index + 1;
        if (target < 0 || target >= prev.length) return prev;
        const next = [...prev];
        [next[index], next[target]] = [next[target], next[index]];

        const updates = shelfSortUpdates(next);
        void Promise.all(
          updates.map(({ id: shelfId, sort_order }) =>
            supabase
              .from("shelves")
              .update({ sort_order })
              .eq("id", shelfId)
              .eq("user_id", user.id)
          )
        ).then((results) => {
          const error = results.find((r) => r.error)?.error;
          if (error) console.error("Failed to reorder shelves:", error.message);
        });

        return next;
      });
    },
    [user, supabase]
  );

  return {
    user,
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
