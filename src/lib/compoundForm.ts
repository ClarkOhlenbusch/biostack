import type { AdminType, Compound, Shelf } from "@/lib/types";

// ── Guided option sets ──────────────────────────────────────────────────────

/** Units offered in the dose picker. Order roughly by how common they are. */
export const DOSE_UNITS = [
  "mcg",
  "mg",
  "g",
  "IU",
  "ml",
  "drops",
  "sprays",
  "capsules",
  "tablets",
  "scoops",
  "puffs",
] as const;

export const FREQUENCY_PRESETS = [
  "Once daily",
  "Twice daily",
  "Three times daily",
  "Every other day",
  "Weekly",
  "Twice weekly",
  "5 days on / 2 off",
  "As needed",
] as const;

export const CUSTOM_FREQUENCY = "Custom…";

/** Presets where a specific time of day doesn't apply. */
const TIMELESS_FREQUENCIES = new Set<string>(["As needed", CUSTOM_FREQUENCY]);

export const TIMES_OF_DAY = ["AM", "Midday", "PM", "Bedtime"] as const;

export function frequencyAllowsTimes(preset: string): boolean {
  return Boolean(preset) && !TIMELESS_FREQUENCIES.has(preset);
}

// ── Form model ──────────────────────────────────────────────────────────────

export interface CompoundFormData {
  name: string;
  doseAmount: string;
  doseUnit: string;
  freqPreset: string;
  freqTimes: string[];
  freqCustom: string;
  totalVolume: string;
  source: string;
  adminType: AdminType;
  notes: string;
  shelfId: string;
}

export const emptyCompoundForm: CompoundFormData = {
  name: "",
  doseAmount: "",
  doseUnit: "mcg",
  freqPreset: "Once daily",
  freqTimes: [],
  freqCustom: "",
  totalVolume: "",
  source: "",
  adminType: "dropper",
  notes: "",
  shelfId: "",
};

// ── Dose parse / compose ────────────────────────────────────────────────────

/** "250 mcg" → { amount: "250", unit: "mcg" }. Tolerant of legacy free text. */
export function parseDose(dose: string): { amount: string; unit: string } {
  const match = dose.trim().match(/^([\d.,/-]+)\s*(.*)$/);
  if (!match) return { amount: "", unit: dose.trim() };
  return { amount: match[1] ?? "", unit: (match[2] ?? "").trim() };
}

export function composeDose(amount: string, unit: string): string {
  const a = amount.trim();
  const u = unit.trim();
  return [a, u].filter(Boolean).join(" ");
}

// ── Frequency parse / compose ───────────────────────────────────────────────

const KNOWN_PRESETS = new Set<string>(FREQUENCY_PRESETS);

/** Reverse of composeFrequency; falls back to Custom for legacy free text. */
export function parseFrequency(frequency: string): {
  preset: string;
  times: string[];
  custom: string;
} {
  const raw = frequency.trim();
  if (!raw) return { preset: "Once daily", times: [], custom: "" };

  const [head, tail] = raw.split(" · ");
  if (KNOWN_PRESETS.has(head)) {
    const times = tail
      ? tail.split(",").map((t) => t.trim()).filter((t) =>
          (TIMES_OF_DAY as readonly string[]).includes(t)
        )
      : [];
    return { preset: head, times, custom: "" };
  }

  return { preset: CUSTOM_FREQUENCY, times: [], custom: raw };
}

export function composeFrequency(
  preset: string,
  times: string[],
  custom: string
): string {
  if (preset === CUSTOM_FREQUENCY) return custom.trim();
  if (!frequencyAllowsTimes(preset) || times.length === 0) return preset;
  return `${preset} · ${times.join(", ")}`;
}

// ── Compound <-> form ───────────────────────────────────────────────────────

export function compoundToForm(compound: Compound): CompoundFormData {
  const { amount, unit } = parseDose(compound.dose);
  const { preset, times, custom } = parseFrequency(compound.frequency);
  return {
    name: compound.name,
    doseAmount: amount,
    doseUnit: unit,
    freqPreset: preset,
    freqTimes: times,
    freqCustom: custom,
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
    dose: composeDose(form.doseAmount, form.doseUnit),
    frequency: composeFrequency(form.freqPreset, form.freqTimes, form.freqCustom),
    totalVolume: form.totalVolume.trim() || undefined,
    source: form.source.trim() || undefined,
    adminType: form.adminType,
    notes: form.notes.trim() || undefined,
    shelfId: form.shelfId,
  };
}

export function isFormValid(form: CompoundFormData) {
  const hasFrequency =
    form.freqPreset === CUSTOM_FREQUENCY
      ? Boolean(form.freqCustom.trim())
      : Boolean(form.freqPreset);
  return Boolean(
    form.name.trim() && form.doseAmount.trim() && hasFrequency && form.shelfId
  );
}

// ── Shelf options (unchanged) ───────────────────────────────────────────────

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
