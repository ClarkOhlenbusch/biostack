import type { AdminType } from "@/lib/types";

export interface LibraryEntry {
  name: string;
  /** Sensible default for how this is most commonly taken. */
  adminType: AdminType;
  /** Optional shorthand / synonyms to match against while typing. */
  aliases?: string[];
}

/**
 * A small bundled catalog of commonly-tracked peptides and supplements.
 * Purely a typing aid — any free-text name is still allowed. Not medical advice.
 */
export const COMPOUND_LIBRARY: LibraryEntry[] = [
  { name: "BPC-157", adminType: "dropper", aliases: ["bpc"] },
  { name: "TB-500", adminType: "vial", aliases: ["tb500", "thymosin beta"] },
  { name: "BPC-157 + TB-500", adminType: "vial", aliases: ["bpc tb"] },
  { name: "GHK-Cu", adminType: "vial", aliases: ["copper peptide"] },
  { name: "Semaglutide", adminType: "vial", aliases: ["sema", "ozempic", "wegovy"] },
  { name: "Tirzepatide", adminType: "vial", aliases: ["tirz", "mounjaro", "zepbound"] },
  { name: "Retatrutide", adminType: "vial", aliases: ["reta"] },
  { name: "Ipamorelin", adminType: "vial", aliases: ["ipa"] },
  { name: "CJC-1295", adminType: "vial", aliases: ["cjc"] },
  { name: "Ipamorelin + CJC-1295", adminType: "vial" },
  { name: "Sermorelin", adminType: "vial" },
  { name: "Tesamorelin", adminType: "vial" },
  { name: "MOTS-c", adminType: "vial" },
  { name: "Epithalon", adminType: "vial", aliases: ["epitalon"] },
  { name: "Thymosin Alpha-1", adminType: "vial", aliases: ["ta1"] },
  { name: "Selank", adminType: "nasal" },
  { name: "Semax", adminType: "nasal" },
  { name: "PT-141", adminType: "nasal", aliases: ["bremelanotide"] },
  { name: "Melanotan II", adminType: "vial", aliases: ["mt2", "mt-2"] },
  { name: "DSIP", adminType: "vial" },
  { name: "NAD+", adminType: "vial", aliases: ["nad"] },
  { name: "Glutathione", adminType: "vial" },
  { name: "Creatine", adminType: "powder", aliases: ["creatine monohydrate"] },
  { name: "L-Glutamine", adminType: "powder", aliases: ["glutamine"] },
  { name: "Collagen Peptides", adminType: "powder", aliases: ["collagen"] },
  { name: "Magnesium Glycinate", adminType: "capsule", aliases: ["magnesium"] },
  { name: "Vitamin D3 + K2", adminType: "capsule", aliases: ["vitamin d", "d3"] },
  { name: "Omega-3 Fish Oil", adminType: "capsule", aliases: ["fish oil", "omega 3"] },
  { name: "Berberine", adminType: "capsule" },
  { name: "Ashwagandha", adminType: "capsule" },
  { name: "Creatine + Electrolytes", adminType: "powder" },
  { name: "NMN", adminType: "capsule", aliases: ["nicotinamide mononucleotide"] },
  { name: "Methylene Blue", adminType: "dropper" },
];

/** Ranked name suggestions for the given query (name + alias substring match). */
export function suggestCompounds(query: string, limit = 6): LibraryEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const scored = COMPOUND_LIBRARY.map((entry) => {
    const name = entry.name.toLowerCase();
    const hitsName = name.includes(q);
    const startsName = name.startsWith(q);
    const hitsAlias = entry.aliases?.some((a) => a.toLowerCase().includes(q));
    if (!hitsName && !hitsAlias) return null;
    // Prefix matches rank first, then name substrings, then alias-only hits.
    const score = startsName ? 0 : hitsName ? 1 : 2;
    return { entry, score };
  }).filter((x): x is { entry: LibraryEntry; score: number } => x !== null);

  scored.sort((a, b) => a.score - b.score || a.entry.name.localeCompare(b.entry.name));
  return scored.slice(0, limit).map((x) => x.entry);
}

/** Exact (case-insensitive) library match for a fully-typed name, if any. */
export function findLibraryEntry(name: string): LibraryEntry | undefined {
  const n = name.trim().toLowerCase();
  return COMPOUND_LIBRARY.find((e) => e.name.toLowerCase() === n);
}
