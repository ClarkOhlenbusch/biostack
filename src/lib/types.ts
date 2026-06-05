export type AdminType = "vial" | "dropper" | "nasal" | "powder" | "capsule";

export interface Compound {
  id: string;
  name: string;
  dose: string;
  frequency: string;
  totalVolume?: string;
  source?: string;
  adminType: AdminType;
  notes?: string;
  shelfId: string;
  createdAt: string;
}

export interface Shelf {
  id: string;
  name: string;
  capacity: number;
}

export const ADMIN_TYPE_LABELS: Record<AdminType, string> = {
  vial: "Vial",
  dropper: "Dropper",
  nasal: "Nasal spray",
  powder: "Raw powder",
  capsule: "Capsule",
};

export const ADMIN_TYPES: AdminType[] = [
  "vial",
  "dropper",
  "nasal",
  "powder",
  "capsule",
];

export const DEFAULT_SHELF_CAPACITY = 5;
export const MIN_SHELF_CAPACITY = 1;
export const MAX_SHELF_CAPACITY = 12;
