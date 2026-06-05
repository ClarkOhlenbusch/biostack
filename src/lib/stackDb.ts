import type { SupabaseClient } from "@supabase/supabase-js";
import type { Compound, Shelf, AdminType } from "@/lib/types";
import type { CompoundRow, ShelfRow } from "@/lib/database.types";
import { DEFAULT_SHELF_CAPACITY } from "@/lib/types";

type Client = SupabaseClient;

const COMPOUNDS_KEY = "biostack-compounds";
const SHELVES_KEY = "biostack-shelves";

export function shelfFromRow(row: ShelfRow): Shelf {
  return { id: row.id, name: row.name, capacity: row.capacity };
}

export function compoundFromRow(row: CompoundRow): Compound {
  return {
    id: row.id,
    name: row.name,
    dose: row.dose,
    frequency: row.frequency,
    totalVolume: row.total_volume ?? undefined,
    source: row.source ?? undefined,
    adminType: row.admin_type as AdminType,
    notes: row.notes ?? undefined,
    shelfId: row.shelf_id,
    createdAt: row.created_at,
  };
}

function orderCompounds(shelves: Shelf[], rows: CompoundRow[]): Compound[] {
  const shelfOrder = new Map(shelves.map((s, i) => [s.id, i]));
  const sorted = [...rows].sort((a, b) => {
    const shelfDiff =
      (shelfOrder.get(a.shelf_id) ?? 0) - (shelfOrder.get(b.shelf_id) ?? 0);
    if (shelfDiff !== 0) return shelfDiff;
    return a.sort_order - b.sort_order;
  });
  return sorted.map(compoundFromRow);
}

export async function fetchStack(
  supabase: Client,
  userId: string
): Promise<{ shelves: Shelf[]; compounds: Compound[] }> {
  const { data: shelfRows, error: shelfError } = await supabase
    .from("shelves")
    .select("*")
    .eq("user_id", userId)
    .order("sort_order");

  if (shelfError) throw shelfError;

  const shelves = (shelfRows ?? []).map(shelfFromRow);

  const { data: compoundRows, error: compoundError } = await supabase
    .from("compounds")
    .select("*")
    .eq("user_id", userId)
    .order("sort_order");

  if (compoundError) throw compoundError;

  return {
    shelves,
    compounds: orderCompounds(shelves, compoundRows ?? []),
  };
}

export async function ensureDefaultShelf(
  supabase: Client,
  userId: string
): Promise<void> {
  const { count, error } = await supabase
    .from("shelves")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  if (error) throw error;
  if (count && count > 0) return;

  const { error: insertError } = await supabase.from("shelves").insert({
    user_id: userId,
    name: "Daily",
    capacity: DEFAULT_SHELF_CAPACITY,
    sort_order: 0,
  });

  if (insertError) throw insertError;
}

function loadLocalStack(): {
  shelves: Shelf[];
  compounds: Compound[];
} | null {
  if (typeof window === "undefined") return null;
  try {
    const shelvesRaw = localStorage.getItem(SHELVES_KEY);
    const compoundsRaw = localStorage.getItem(COMPOUNDS_KEY);
    if (!shelvesRaw && !compoundsRaw) return null;
    const shelves: Shelf[] = shelvesRaw ? JSON.parse(shelvesRaw) : [];
    const compounds: Compound[] = compoundsRaw ? JSON.parse(compoundsRaw) : [];
    if (shelves.length === 0 && compounds.length === 0) return null;
    return { shelves, compounds };
  } catch {
    return null;
  }
}

function clearLocalStack(): void {
  localStorage.removeItem(SHELVES_KEY);
  localStorage.removeItem(COMPOUNDS_KEY);
}

export async function migrateLocalStorageIfNeeded(
  supabase: Client,
  userId: string
): Promise<void> {
  const local = loadLocalStack();
  if (!local) return;

  const { count, error } = await supabase
    .from("shelves")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  if (error) throw error;
  if (count && count > 0) {
    clearLocalStack();
    return;
  }

  const shelfIdMap = new Map<string, string>();
  const shelfInserts = local.shelves.map((shelf, index) => {
    const newId = crypto.randomUUID();
    shelfIdMap.set(shelf.id, newId);
    return {
      id: newId,
      user_id: userId,
      name: shelf.name,
      capacity: shelf.capacity,
      sort_order: index,
    };
  });

  if (shelfInserts.length === 0) {
    const defaultId = crypto.randomUUID();
    shelfInserts.push({
      id: defaultId,
      user_id: userId,
      name: "Daily",
      capacity: DEFAULT_SHELF_CAPACITY,
      sort_order: 0,
    });
    shelfIdMap.set("default", defaultId);
  }

  const fallbackShelfId = shelfInserts[0].id;

  const compoundInserts = local.compounds.map((compound, index) => ({
    id: crypto.randomUUID(),
    user_id: userId,
    shelf_id: shelfIdMap.get(compound.shelfId) ?? fallbackShelfId,
    name: compound.name,
    dose: compound.dose,
    frequency: compound.frequency,
    total_volume: compound.totalVolume ?? null,
    source: compound.source ?? null,
    admin_type: compound.adminType,
    notes: compound.notes ?? null,
    sort_order: index,
    created_at: compound.createdAt,
  }));

  if (shelfInserts.length > 0) {
    const { error: shelfError } = await supabase
      .from("shelves")
      .insert(shelfInserts);
    if (shelfError) throw shelfError;
  }

  if (compoundInserts.length > 0) {
    const { error: compoundError } = await supabase
      .from("compounds")
      .insert(compoundInserts);
    if (compoundError) throw compoundError;
  }

  clearLocalStack();
}

export function compoundSortUpdates(
  compounds: Compound[],
  shelves: Shelf[]
): { id: string; shelf_id: string; sort_order: number }[] {
  const updates: { id: string; shelf_id: string; sort_order: number }[] = [];
  for (const shelf of shelves) {
    const onShelf = compounds.filter((c) => c.shelfId === shelf.id);
    onShelf.forEach((compound, index) => {
      updates.push({
        id: compound.id,
        shelf_id: shelf.id,
        sort_order: index,
      });
    });
  }
  return updates;
}

export function shelfSortUpdates(
  shelves: Shelf[]
): { id: string; sort_order: number }[] {
  return shelves.map((shelf, index) => ({ id: shelf.id, sort_order: index }));
}
