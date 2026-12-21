/** Weight names in display order. "Regular" is the unset/default weight. */
export const WEIGHT_ORDER = [
  "Thin",
  "Extra Light",
  "Light",
  "Book",
  "Regular",
  "Medium",
  "Semi Bold",
  "Bold",
  "Extra Bold",
  "Black",
];

export const sortByWeight = (a, b) =>
  WEIGHT_ORDER.indexOf(a.weight) - WEIGHT_ORDER.indexOf(b.weight);

/** "Gentium 7.000" -> "Gentium"; "Base font (Gentium 7.000)" -> "Base font (Gentium)" */
export const stripVersion = (name) =>
  String(name ?? "").replace(/\s+\d+(?:\.\d+)+(?=\)?$)/, "");

/** Family key used for the "Base font (...)" fallback entry in script lists. */
export const BASE_FALLBACK_FAMILY = "base-fallback";
