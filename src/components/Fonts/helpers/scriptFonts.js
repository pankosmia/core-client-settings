import awamiFfsLessPuncAndSpacing from "../data/awamiFfsLessPuncAndSpacing.json";
import { BASE_FALLBACK_FAMILY } from "./fontFamilies";
import { LATIN_HIGHLIGHT_RANGE } from "./featureHighlight";

const I18N = "pages:core-settings:";

/** Sidebar / tab order */
export const SCRIPT_KEYS = ["base", "greek", "hebrew", "arabicUrdu", "myanmar"];

/** Order the font_class substrings are concatenated in (must not change) */
export const FONT_SET_ORDER = [
  "greek",
  "hebrew",
  "myanmar",
  "arabicUrdu",
  "base",
];

export const PREVIEW_FONT_SIZE = "100%"; //old Fallback used to be 125%. Check 150%.
export const PREVIEW_LINE_HEIGHT = "normal"; //old Fallback used to be 1.4. Check 1.2.

const kebab = (key) => key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
const capitalize = (key) => key.charAt(0).toUpperCase() + key.slice(1);

/** Per-script settings that are not fonts. Everything else is derived from `key`. */
const SCRIPT_SETTINGS = {
  base: {
    isBase: true,
    menuExample: "ABCabc123",
    previewText: "Au commencement... / In the beginning...",
    previewHeight: "clamp(6.25rem, 9vh, 6.25rem)",
    previewMinHeight: "6.25rem",
    unicodeRange: "",
    highlightRange: LATIN_HIGHLIGHT_RANGE,
    ffsIdInParent: true,
    features: {
      resetMode: "defaults",
      cleanExampleLabels: (str) =>
        str
          .replace("(all letters with capital equivalents)", "")
          .replace("(all capitals)", "")
          .replace(
            "                                                                    ",
            "",
          ),
    },
  },
  greek: {
    menuExample: "παράδειγμα",
    previewText:
      "Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν, καὶ θεὸς ἦν ὁ λόγος.",
    previewHeight: "clamp(2.5rem, 3vh, 2.5rem)",
    previewMinHeight: "2.5rem",
    unicodeRange: "\\u{0370}-\\u{03FF}\\u{1F00}-\\u{1FFF}\\u{10140}-\\u{1018F}",
  },
  hebrew: {
    menuExample: "רוּחַ",
    previewText: "שֹׁ אֶ֒ וֹ וֺ אׄ אׅ רוּחַ",
    previewHeight: "clamp(2.75rem, 3.5vh, 2.75rem)",
    previewMinHeight: "2.75rem",
    unicodeRange: "\\u{0590}-\\u{05FF}\\u{FB00}-\\u{FB4F}",
  },
  arabicUrdu: {
    menuExample: "مثال",
    previewText: "في البدء كان الكلمة والكلمة كان عند الله وكان الكلمة الله.",
    previewHeight: "clamp(3.75rem, 6vh, 3.75rem)",
    previewMinHeight: "3.75rem",
    unicodeRange:
      "\\u{0600}-\\u{06FF}\\u{0750}-\\u{077F}\\u{FB50}-\\u{FDFF}\\u{FE70}-\\u{FEFF}\\u{08A0}-\\u{08FF}\\u{0870}-\\u{089F}\\u{10EC0}-\\u{10EFF}",
    features: {
      resetMode: "empty",
      // Removing wdsp and punc for now by using awamiFfsLessPuncAndSpacing.
      optionsOverride: awamiFfsLessPuncAndSpacing,
      boxSx: { pl: "9px" },
    },
    /** Without Graphite every Awami weight renders as Noto Nastaliq Urdu */
    alsoDefault: (idStr, isGraphite) =>
      !isGraphite && idStr.startsWith("Pankosmia-AwamiNastaliq"),
  },
  myanmar: {
    menuExample: "ဥပမာ",
    previewText:
      "အစဦး၌ နှုတ်ကပတ်တော်ရှိ၏။ နှုတ်ကပတ်တော်သည် ဘုရားသခင်နှင့်အတူရှိ၏။ နှုတ်ကပတ်တော် သည်လည်း ဘုရားသခင်ဖြစ်တော်မူ၏။",
    previewHeight: "clamp(5rem, 7.5vh, 5rem)",
    previewMinHeight: "5rem",
    unicodeRange:
      "\\u{1000}-\\u{109F}\\u{AA60}-\\u{AA7F}\\u{A9E0}-\\u{A9FF}\\u{116D0}-\\u{116FF}\\u{A900}-\\u{A92F}",
    ffsIdInParent: true,
    features: { resetMode: "defaults" },
  },
};

export const SCRIPTS = Object.fromEntries(
  SCRIPT_KEYS.map((key) => {
    const s = SCRIPT_SETTINGS[key];
    const lc = key.toLowerCase();
    return [
      key,
      {
        key,
        ...s,
        tabLabel: s.isBase ? `${I18N}base_font` : `${I18N}${lc}scriptfont`,
        sectionTitle: s.isBase ? `${I18N}base_font` : `${I18N}${lc}script`,
        idPrefix: `select-${kebab(key)}`,
        previewId: `example${capitalize(key)}`,
        highlightRange: s.highlightRange ?? s.unicodeRange,
      },
    ];
  }),
);

/**
 * Fonts by script:
 *  id = substring in font_class
 *  settings_id = lookup in fontFeatureSettings
 *  family / weight = family dropdown + Weight dropdown ("Regular" entries appear in the family list)
 *  isDefault = factory setting for the script
 *  example comes from the script's menuExample; weight defaults to "Regular", settings_id to "".
 */
const withDefaults = (key, list) =>
  list.map((f) => ({
    settings_id: "",
    weight: "Regular",
    ...f,
    example: SCRIPTS[key].menuExample,
  }));

/** "Use the base font" entry in each script list */
const baseFallback = (key, label) => ({
  display_name: label,
  id: "",
  name: "",
  settings_id: "",
  family: BASE_FALLBACK_FAMILY,
  weight: "Regular",
  example: SCRIPTS[key].menuExample,
});

export const BASE_FONTS = withDefaults("base", [
  {
    display_name: "Andika 7.000",
    id: "Pankosmia-AndikaPankosmia-Gentium",
    name: "Pankosmia-Andika",
    settings_id: "Andika",
    family: "Andika",
  },
  {
    display_name: "Charis 7.000",
    id: "Pankosmia-CharisPankosmia-Gentium",
    name: "Pankosmia-Charis",
    settings_id: "Charis",
    family: "Charis",
  },
  {
    display_name: "Gentium 7.000",
    id: "Pankosmia-Gentium",
    name: "Pankosmia-Gentium",
    settings_id: "Gentium",
    family: "Gentium",
    isDefault: true,
    isSayRegular: true,
  },
  {
    display_name: "Gentium Book 7.000",
    id: "Pankosmia-GentiumBook",
    name: "Pankosmia-Gentium Book",
    settings_id: "Gentium",
    family: "Gentium",
    weight: "Book",
  },
  {
    display_name: "Open Sans 3.003",
    id: "Pankosmia-OpenSansPankosmia-Gentium",
    name: "Pankosmia-Open Sans",
    family: "Open Sans",
  },
  {
    display_name: "Roboto 2.137",
    id: "Pankosmia-RobotoPankosmia-Gentium",
    name: "Pankosmia-Roboto",
    family: "Roboto",
  },
  {
    display_name: "Roboto Black 2.137",
    id: "Pankosmia-RobotoBlackPankosmia-Gentium",
    name: "Pankosmia-Roboto Black",
    family: "Roboto",
    weight: "Black",
  },
  {
    display_name: "Roboto Light 2.137",
    id: "Pankosmia-RobotoLightPankosmia-Gentium",
    name: "Pankosmia-Roboto Light",
    family: "Roboto",
    weight: "Light",
  },
  {
    display_name: "Roboto Medium 2.137",
    id: "Pankosmia-RobotoMediumPankosmia-Gentium",
    name: "Pankosmia-Roboto Medium",
    family: "Roboto",
    weight: "Medium",
  },
  {
    display_name: "Roboto Thin 2.137",
    id: "Pankosmia-RobotoThinPankosmia-Gentium",
    name: "Pankosmia-Roboto Thin",
    family: "Roboto",
    weight: "Thin",
  },
]);

const GREEK_FONTS = withDefaults("greek", [
  {
    display_name: "Cardo 1.0451",
    id: "Pankosmia-Cardo",
    name: "Pankosmia-Cardo",
    family: "Cardo",
    isDefault: true,
    isSayRegular: false,
  },
  {
    display_name: "Galatia SIL 2.1",
    id: "Pankosmia-GalatiaSIL",
    name: "Pankosmia-Galatia SIL",
    family: "Galatia SIL",
  },
]);

const HEBREW_FONTS = withDefaults("hebrew", [
  {
    display_name: "Ezra SIL 2.51",
    id: "Pankosmia-EzraSIL",
    name: "Pankosmia-Ezra SIL",
    family: "Ezra SIL",
    isDefault: true,
    isSayRegular: false,
  },
  {
    display_name: "Ezra SIL SR 2.51",
    id: "Pankosmia-EzraSILSR",
    name: "Pankosmia-Ezra SIL SR",
    family: "Ezra SIL SR",
  },
]);

const MYANMAR_FONTS = withDefaults("myanmar", [
  {
    display_name: "Padauk 6.000",
    id: "Pankosmia-Padauk",
    name: "Pankosmia-Padauk",
    settings_id: "Padauk",
    family: "Padauk",
    isDefault: true,
    isSayRegular: true,
  },
  {
    display_name: "Padauk Medium 6.000",
    id: "Pankosmia-PadaukMedium",
    name: "Pankosmia-Padauk Medium",
    settings_id: "Padauk",
    family: "Padauk",
    weight: "Medium",
  },
  {
    display_name: "Padauk Semi Bold 6.000",
    id: "Pankosmia-PadaukSemiBold",
    name: "Pankosmia-Padauk Semi Bold",
    settings_id: "Padauk",
    family: "Padauk",
    weight: "Semi Bold",
  },
  {
    display_name: "Padauk Extra Bold 6.000",
    id: "Pankosmia-PadaukExtraBold",
    name: "Pankosmia-Padauk Extra Bold",
    settings_id: "Padauk",
    family: "Padauk",
    weight: "Extra Bold",
  },
]);

/** Script lists that only depend on the base fallback label */
export const buildScriptFontLists = (baseFallbackLabel) => ({
  greek: [...GREEK_FONTS, baseFallback("greek", baseFallbackLabel)],
  hebrew: [...HEBREW_FONTS, baseFallback("hebrew", baseFallbackLabel)],
  myanmar: [...MYANMAR_FONTS, baseFallback("myanmar", baseFallbackLabel)],
});

/** Arabic/Urdu (Awami Nastaliq requires Graphite) */
export const buildArabicUrduFonts = (isGraphite, baseFallbackLabel) => {
  const awami = (weight, idPart, version = "3.400") => ({
    display_name: isGraphite
      ? `Awami Nastaliq${weight === "Regular" ? "" : ` ${weight}`} ${version}`
      : "Noto Nastaliq Urdu 4.000",
    id: `Pankosmia-AwamiNastaliq${idPart}Pankosmia-NotoNastaliqUrdu`,
    name: `Pankosmia-Awami Nastaliq${weight === "Regular" ? "" : ` ${weight}`}`,
    settings_id: "Awami Nastaliq",
    family: "Awami Nastaliq",
    weight,
    ...(weight === "Regular" && { isDefault: true, isSayRegular: true }),
  });
  return [
    ...withDefaults("arabicUrdu", [
      awami("Regular", ""),
      awami("Medium", "Medium"),
      awami("Semi Bold", "SemiBold"),
      awami("Extra Bold", "ExtraBold"),
      {
        display_name: "Noto Naskh Arabic 2.018",
        id: "Pankosmia-NotoNaskhArabic",
        name: "Pankosmia-Noto Naskh Arabic",
        family: "Noto Naskh Arabic",
      },
    ]),
    baseFallback("arabicUrdu", baseFallbackLabel),
  ];
};

export const getDefaultFont = (fonts) => fonts.find((f) => f.isDefault);
