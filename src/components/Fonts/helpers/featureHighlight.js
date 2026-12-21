/** Feature data filter: hide categories/sets that need the other rendering engine. */
export const isRenderable = (isGraphite) => (item) =>
  isGraphite
    ? item.opentype_render_required !== true
    : item.graphite_render_required !== true;

// /** Walk font-detect-rhl feature data and call fn(set) for each renderable set. */
const forEachSet = (ffsArr, isGraphite, fn) => {
  const renderable = isRenderable(isGraphite);
  ffsArr.forEach((font) =>
    font.categories.forEach((categories) =>
      categories.category
        .filter(renderable)
        .forEach((category) =>
          category.sets.forEach((sets) =>
            sets.set.filter(renderable).forEach(fn),
          ),
        ),
    ),
  );
};

/** Text exactly as renderToString would output it (escaped; null/undefined/booleans render nothing). */
const asRenderedText = (v) =>
  v == null || typeof v === "boolean"
    ? ""
    : String(v)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#x27;");

/**
 * Font-feature-settings CSS string: ` "name" value` entries joined by ",".
 * Same output as the previous renderToString / ~ replacement approach.
 */
export const toFfsCss = (settings) =>
  settings
    .map((s) => ` "${asRenderedText(s.name)}" ${asRenderedText(s.value)}`)
    .join(",");

/** [{name, value}] defaults, same shape FontFeatureDefaults produces. */
export const getFeatureDefaults = (ffsArr, isGraphite) => {
  const out = [];
  forEachSet(ffsArr, isGraphite, (set) =>
    out.push({ name: set.name, value: set.default }),
  );
  return out;
};

/** Plain text of an HTML label (tags removed, entities decoded). */
const labelText = (html) => {
  if (typeof DOMParser === "undefined") {
    return String(html ?? "").replace(/(<([^>]+)>)/gi, "");
  }
  return new DOMParser().parseFromString(String(html ?? ""), "text/html").body
    .textContent;
};

/**
 * Continuous script runs from the option labels of the feature set named setName,
 * longest first.
 */
export const getAffectedStrings = (
  ffsArr,
  isGraphite,
  setName,
  unicodeRange,
) => {
  if (!setName || typeof unicodeRange !== "string" || !unicodeRange) return [];
  let runPattern;
  try {
    runPattern = new RegExp(`[${unicodeRange}]+`, "gu");
  } catch {
    return []; // bad range: no highlights rather than a crash
  }
  const found = new Set();
  forEachSet(ffsArr, isGraphite, (set) => {
    if (set.name !== setName) return;
    [set.label, ...(set.options || []).map((o) => o.label)]
      .filter(Boolean)
      .forEach((html) => {
        for (const match of labelText(html).matchAll(runPattern)) {
          found.add(match[0]);
        }
      });
  });
  return [...found].sort((a, b) => b.length - a.length);
};

/** Indexes where grapheme clusters start, plus the end of the string. */
const graphemeBoundaries = (str) => {
  const bounds = new Set([0, str.length]);
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: "grapheme",
    });
    for (const s of segmenter.segment(str)) bounds.add(s.index);
  } else {
    for (let i = 0; i <= str.length; i++) bounds.add(i);
  }
  return bounds;
};

/** Split text into [{text, hit}] runs; hits are exact matches on cluster boundaries. */
export const splitByHighlights = (text, needles) => {
  const str = String(text ?? "");
  if (!needles?.length || !str) return [{ text: str, hit: false }];
  const bounds = graphemeBoundaries(str);
  const runs = [];
  const push = (t, hit) => {
    const last = runs[runs.length - 1];
    if (last && last.hit === hit) last.text += t;
    else runs.push({ text: t, hit });
  };
  let i = 0;
  while (i < str.length) {
    const needle =
      bounds.has(i) &&
      needles.find((n) => str.startsWith(n, i) && bounds.has(i + n.length));
    if (needle) {
      push(needle, true);
      i += needle.length;
    } else {
      push(str[i], false);
      i += 1;
    }
  }
  return runs;
};

/** Latin (incl. IPA, modifiers, combining marks, extended Latin) and digits, for Base highlighting */
export const LATIN_HIGHLIGHT_RANGE =
  "\\u{0030}-\\u{0039}\\u{0041}-\\u{005A}\\u{0061}-\\u{007A}\\u{00C0}-\\u{024F}" +
  "\\u{0250}-\\u{02FF}\\u{0300}-\\u{036F}\\u{1D00}-\\u{1DBF}\\u{1E00}-\\u{1EFF}" +
  "\\u{2C60}-\\u{2C7F}\\u{A720}-\\u{A7FF}\\u{AB30}-\\u{AB6F}";

/**
 * Feature data without named features (set names).
 * Set groups and categories left empty are removed too.
 * This is used in handling Awami removal of wdsp and punc
 */
export const withoutFeatures = (ffsArr, names) =>
  ffsArr.map((font) => ({
    ...font,
    categories: font.categories.map((categories) => ({
      ...categories,
      category: categories.category
        .map((category) => ({
          ...category,
          sets: category.sets
            .map((sets) => ({
              ...sets,
              set: sets.set.filter((set) => !names.includes(set.name)),
            }))
            .filter((sets) => sets.set.length > 0),
        }))
        .filter((category) => category.sets.length > 0),
    })),
  }));
