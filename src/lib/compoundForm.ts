import type { AdminType, Compound, Shelf } from "@/lib/types";

export interface CompoundFormData {
  name: string;
  dose: string;
  frequency: string;
  totalVolume: string;
  source: string;
  adminType: AdminType;
  notes: string;
  shelfId: string;
}

export const emptyCompoundForm: CompoundFormData = {
  name: "",
  dose: "",
  frequency: "",
  totalVolume: "",
  source: "",
  adminType: "dropper",
  notes: "",
  shelfId: "",
};

export function compoundToForm(compound: Compound): CompoundFormData {
  return {
    name: compound.name,
    dose: compound.dose,
    frequency: compound.frequency,
    totalVolume: compound.totalVolume ?? "",
    source: compound.source ?? "",
    adminType: compound.adminType,
    notes: compound.notes ?? "",
    shelfId: compound.shelfId,
  };
}

export function formToCompoundFields(form: CompoundFormData) {
  return {
    name: form.name.trim(),
    dose: form.dose.trim(),
    frequency: form.frequency.trim(),
    totalVolume: form.totalVolume.trim() || undefined,
    source: form.source.trim() || undefined,
    adminType: form.adminType,
    notes: form.notes.trim() || undefined,
    shelfId: form.shelfId,
  };
}

export function isFormValid(form: CompoundFormData) {
  return Boolean(
    form.name.trim() &&
      form.dose.trim() &&
      form.frequency.trim() &&
      form.shelfId
  );
}

export interface ShelfOption {
  id: string;
  name: string;
  count: number;
  capacity: number;
  disabled: boolean;
}

export function buildShelfOptions(
  shelves: Shelf[],
  compounds: Compound[],
  excludeId?: string
): ShelfOption[] {
  return shelves.map((shelf) => {
    const count = compounds.filter(
      (c) => c.shelfId === shelf.id && c.id !== excludeId
    ).length;
    return {
      id: shelf.id,
      name: shelf.name,
      count,
      capacity: shelf.capacity,
      disabled: count >= shelf.capacity,
    };
  });
}

export function firstAvailableShelfId(options: ShelfOption[]): string {
  return (options.find((o) => !o.disabled) ?? options[0])?.id ?? "";
}
