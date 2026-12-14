import { useState, useEffect, useContext, useMemo, Fragment } from "react";
import PropTypes from "prop-types";
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  Stack,
  Tooltip,
  Typography,
  Button,
} from "@mui/material";
import RestoreIcon from "@mui/icons-material/Restore";
import { fontFeatureSettings, useAssumeGraphite } from "font-detect-rhl";
import { postEmpty } from "pankosmia-lib/http";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext as I18nContext, typographyContext } from "pankosmia-rcl";
import { stripVersion, BASE_FALLBACK_FAMILY } from "../helpers/fontFamilies";
import BlendedFontArabicUrduSelection from "./BlendedFontArabicUrduSelection";
import BlendedFontMyanmarSelection from "./BlendedFontMyanmarSelection";
import BlendedFontGreekSelection from "./BlendedFontGreekSelection";
import BlendedFontHebrewSelection from "./BlendedFontHebrewSelection";
import BlendedFontBaseSelection from "./BlendedFontBaseSelection";

const NOTO_NASTALIQ_NAME = "Pankosmia-Noto Nastaliq Urdu";

export default function BlendedFontsPage(blendedFontsPageProps) {
  const { typographyRef } = useContext(typographyContext);
  const { i18nRef } = useContext(I18nContext);
  const { isGraphite } = blendedFontsPageProps;

  // Font Class Substrings
  const [selectedHebrewFontClassSubstr, setSelectedHebrewFontClassSubstr] =
    useState("");
  const [selectedGreekFontClassSubstr, setSelectedGreekFontClassSubstr] =
    useState("");
  const [selectedMyanmarFontClassSubstr, setSelectedMyanmarFontClassSubstr] =
    useState("");
  const [
    selectedArabicUrduFontClassSubstr,
    setSelectedArabicUrduFontClassSubstr,
  ] = useState("");
  const [selectedBaseFontClassSubstr, setSelectedBaseFontClassSubstr] =
    useState("");
  const [selectedFontClass, setSelectedFontClass] = useState("");
  const [selectedTab, setSelectedTab] = useState("base");
  const [fontClassIdsArr, setFontClassIdsArr] = useState([]);

  // Font Name
  const [hebrewFontName, setHebrewFontName] = useState([]);
  const [greekFontName, setGreekFontName] = useState([]);
  const [myanmarFontName, setMyanmarFontName] = useState([]);
  const [arabicUrduFontName, setArabicUrduFontName] = useState([]);
  const [baseFontName, setBaseFontName] = useState([]);

  // Font-feature-settings (Ffs) id
  const [myanmarFfsId, setMyanmarFfsId] = useState([]);
  const [baseFfsId, setBaseFfsId] = useState([]);

  // Display names
  const [baseFontDisplayName, setBaseFontDisplayName] = useState([]);
  const [greekFontDisplayName, setGreekFontDisplayName] = useState([]);
  const [hebrewFontDisplayName, setHebrewFontDisplayName] = useState([]);
  const [arabicUrduFontDisplayName, setArabicUrduFontDisplayName] = useState(
    [],
  );
  const [myanmarFontDisplayName, setMyanmarFontDisplayName] = useState([]);

  const isFirefox = useAssumeGraphite({});

  /** Label for the "use the base font" entry in each script list */
  const baseFallbackLabel = `${doI18n("pages:core-settings:base_font", i18nRef.current)} (${baseFontDisplayName})`;
  const baseFallback = (example) => ({
    display_name: baseFallbackLabel,
    id: "",
    name: "",
    settings_id: "",
    family: BASE_FALLBACK_FAMILY,
    weight: "Regular",
    example,
  });

  /**
   * Fonts by script:
   *  id = substring in font_class
   *  settings_id = lookup in fontFeatureSettings
   *  family / weight = family dropdown + Weight dropdown ("Regular" entries appear in the family list)
   */
  const webFontsHebrew = useMemo(
    () => [
      {
        display_name: "Ezra SIL 2.51",
        id: "Pankosmia-EzraSIL",
        name: "Pankosmia-Ezra SIL",
        settings_id: "",
        family: "Ezra SIL",
        weight: "Regular",
        example: "רוּחַ",
      },
      {
        display_name: "Ezra SIL SR 2.51",
        id: "Pankosmia-EzraSILSR",
        name: "Pankosmia-Ezra SIL SR",
        settings_id: "",
        family: "Ezra SIL SR",
        weight: "Regular",
        example: "רוּחַ",
      },
      baseFallback("רוּחַ"),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [baseFallbackLabel],
  );

  const webFontsGreek = useMemo(
    () => [
      {
        display_name: "Cardo 1.0451",
        id: "Pankosmia-Cardo",
        name: "Pankosmia-Cardo",
        settings_id: "",
        family: "Cardo",
        weight: "Regular",
        example: "παράδειγμα",
      },
      {
        display_name: "Galatia SIL 2.1",
        id: "Pankosmia-GalatiaSIL",
        name: "Pankosmia-Galatia SIL",
        settings_id: "",
        family: "Galatia SIL",
        weight: "Regular",
        example: "παράδειγμα",
      },
      baseFallback("παράδειγμα"),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [baseFallbackLabel],
  );

  const webFontsMyanmar = useMemo(
    () => [
      {
        display_name: "Padauk 6.000",
        id: "Pankosmia-Padauk",
        name: "Pankosmia-Padauk",
        settings_id: "Padauk",
        family: "Padauk",
        weight: "Regular",
        example: "ဥပမာ",
      },
      {
        display_name: "Padauk Medium 6.000",
        id: "Pankosmia-PadaukMedium",
        name: "Pankosmia-Padauk Medium",
        settings_id: "Padauk",
        family: "Padauk",
        weight: "Medium",
        example: "ဥပမာ",
      },
      {
        display_name: "Padauk Semi Bold 6.000",
        id: "Pankosmia-PadaukSemiBold",
        name: "Pankosmia-Padauk Semi Bold",
        settings_id: "Padauk",
        family: "Padauk",
        weight: "Semi Bold",
        example: "ဥပမာ",
      },
      {
        display_name: "Padauk Extra Bold 6.000",
        id: "Pankosmia-PadaukExtraBold",
        name: "Pankosmia-Padauk Extra Bold",
        settings_id: "Padauk",
        family: "Padauk",
        weight: "Extra Bold",
        example: "ဥပမာ",
      },
      baseFallback("ဥပမာ"),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [baseFallbackLabel],
  );

  const webFontsArabicUrdu = useMemo(() => {
    const awami = (weight, idPart, version = "3.400") => ({
      display_name: isGraphite
        ? `Awami Nastaliq${weight === "Regular" ? "" : ` ${weight}`} ${version}`
        : "Noto Nastaliq Urdu 4.000",
      id: `Pankosmia-AwamiNastaliq${idPart}Pankosmia-NotoNastaliqUrdu`,
      name: `Pankosmia-Awami Nastaliq${weight === "Regular" ? "" : ` ${weight}`}`,
      settings_id: "Awami Nastaliq",
      family: "Awami Nastaliq",
      weight,
      example: "مثال",
    });
    return [
      awami("Regular", ""),
      awami("Medium", "Medium"),
      awami("Semi Bold", "SemiBold"),
      awami("Extra Bold", "ExtraBold"),
      {
        display_name: "Noto Naskh Arabic 2.018",
        id: "Pankosmia-NotoNaskhArabic",
        name: "Pankosmia-Noto Naskh Arabic",
        settings_id: "",
        family: "Noto Naskh Arabic",
        weight: "Regular",
        example: "مثال",
      },
      baseFallback("مثال"),
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseFallbackLabel, isGraphite]);

  const webFontsBase = useMemo(
    () => [
      {
        display_name: "Andika 7.000",
        id: "Pankosmia-AndikaPankosmia-Gentium",
        name: "Pankosmia-Andika",
        settings_id: "Andika",
        family: "Andika",
        weight: "Regular",
        example: "ABCabc123",
      },
      {
        display_name: "Charis 7.000",
        id: "Pankosmia-CharisPankosmia-Gentium",
        name: "Pankosmia-Charis",
        settings_id: "Charis",
        family: "Charis",
        weight: "Regular",
        example: "ABCabc123",
      },
      {
        display_name: "Gentium 7.000",
        id: "Pankosmia-Gentium",
        name: "Pankosmia-Gentium",
        settings_id: "Gentium",
        family: "Gentium",
        weight: "Regular",
        example: "ABCabc123",
      },
      {
        display_name: "Gentium Book 7.000",
        id: "Pankosmia-GentiumBook",
        name: "Pankosmia-Gentium Book",
        settings_id: "Gentium",
        family: "Gentium",
        weight: "Book",
        example: "ABCabc123",
      },
      {
        display_name: "Open Sans 3.003",
        id: "Pankosmia-OpenSansPankosmia-Gentium",
        name: "Pankosmia-Open Sans",
        settings_id: "",
        family: "Open Sans",
        weight: "Regular",
        example: "ABCabc123",
      },
      {
        display_name: "Roboto 2.137",
        id: "Pankosmia-RobotoPankosmia-Gentium",
        name: "Pankosmia-Roboto",
        settings_id: "",
        family: "Roboto",
        weight: "Regular",
        example: "ABCabc123",
      },
      {
        display_name: "Roboto Black 2.137",
        id: "Pankosmia-RobotoBlackPankosmia-Gentium",
        name: "Pankosmia-Roboto Black",
        settings_id: "",
        family: "Roboto",
        weight: "Black",
        example: "ABCabc123",
      },
      {
        display_name: "Roboto Light 2.137",
        id: "Pankosmia-RobotoLightPankosmia-Gentium",
        name: "Pankosmia-Roboto Light",
        settings_id: "",
        family: "Roboto",
        weight: "Light",
        example: "ABCabc123",
      },
      {
        display_name: "Roboto Medium 2.137",
        id: "Pankosmia-RobotoMediumPankosmia-Gentium",
        name: "Pankosmia-Roboto Medium",
        settings_id: "",
        family: "Roboto",
        weight: "Medium",
        example: "ABCabc123",
      },
      {
        display_name: "Roboto Thin 2.137",
        id: "Pankosmia-RobotoThinPankosmia-Gentium",
        name: "Pankosmia-Roboto Thin",
        settings_id: "",
        family: "Roboto",
        weight: "Thin",
        example: "ABCabc123",
      },
    ],
    [],
  );

  /** Create an array of font_class substrings from the font_set string. */
  useEffect(() => {
    if (!fontClassIdsArr.length) {
      setFontClassIdsArr(
        selectedFontClass !== ""
          ? selectedFontClass.replace(/Pankosmia-/g, "~Pankosmia-").split("~")
          : [],
      );
    }
  }, [selectedFontClass, fontClassIdsArr.length]);

  /** Set INITIAL substrings, ffs ids, display names and font names for each script. */
  useEffect(() => {
    if (selectedBaseFontClassSubstr.toString() !== "") return;
    const pick = (list) =>
      list.filter((item) => fontClassIdsArr.includes(item.id));

    // Hebrew
    const hebrew = pick(webFontsHebrew);
    setSelectedHebrewFontClassSubstr(hebrew.map((f) => f.id));
    setHebrewFontDisplayName(hebrew.map((f) => f.display_name));
    setHebrewFontName(hebrew.map((f) => f.name));

    // Greek
    const greek = pick(webFontsGreek);
    setSelectedGreekFontClassSubstr(greek.map((f) => f.id));
    setGreekFontDisplayName(greek.map((f) => f.display_name));
    setGreekFontName(greek.map((f) => f.name));

    // Myanmar
    const myanmar = pick(webFontsMyanmar);
    setSelectedMyanmarFontClassSubstr(myanmar.map((f) => f.id));
    setMyanmarFfsId(myanmar.map((f) => f.settings_id));
    setMyanmarFontDisplayName(myanmar.map((f) => f.display_name));
    setMyanmarFontName(myanmar.map((f) => f.name));

    // Arabic/Urdu (Awami Nastaliq requires Graphite)
    const arabicUrduIds = webFontsArabicUrdu.map((f) => f.id);
    const awamiToAdj = fontClassIdsArr.filter((item) =>
      item.includes("AwamiNastaliq"),
    );
    const arabicUrduIdAdj =
      awamiToAdj.toString() !== ""
        ? awamiToAdj + "Pankosmia-NotoNastaliqUrdu"
        : fontClassIdsArr.filter((item) => arabicUrduIds.includes(item));
    const arabicUrduId =
      arabicUrduIdAdj === "Pankosmia-NotoNastaliqUrdu" ? "" : arabicUrduIdAdj;
    setSelectedArabicUrduFontClassSubstr(arabicUrduId);
    const arabicUrdu = webFontsArabicUrdu.filter(
      (f) => f.id === arabicUrduId.toString(),
    );
    setArabicUrduFontDisplayName(arabicUrdu.map((f) => f.display_name));
    setArabicUrduFontName(arabicUrdu.map((f) => f.name));

    // Base (fallback font added except where a Gentium font is selected)
    const baseGentiums = webFontsBase
      .filter((i) => i.name.includes("Gentium"))
      .map((f) => f.id);
    const baseOthers = webFontsBase
      .filter((i) => !i.name.includes("Gentium"))
      .map((f) => f.id);
    const idsArrAdj = fontClassIdsArr.join("Pankosmia-Gentium,").split(",");
    const baseIdToAdj = baseOthers.filter((i) => idsArrAdj.includes(i));
    const baseGentiumId = baseGentiums.filter((i) =>
      fontClassIdsArr.includes(i),
    );
    const baseId = baseIdToAdj.length !== 0 ? baseIdToAdj : baseGentiumId;
    setSelectedBaseFontClassSubstr(baseId);
    const base = webFontsBase.filter((f) => f.id === baseId.toString());
    setBaseFfsId(base.map((f) => f.settings_id));
    setBaseFontDisplayName(base.map((f) => f.display_name));
    setBaseFontName(base.map((f) => f.name));
  }, [
    fontClassIdsArr,
    selectedBaseFontClassSubstr,
    webFontsArabicUrdu,
    webFontsBase,
    webFontsGreek,
    webFontsHebrew,
    webFontsMyanmar,
  ]);

  const fontSetStr =
    "fonts-" +
    selectedGreekFontClassSubstr +
    selectedHebrewFontClassSubstr +
    selectedMyanmarFontClassSubstr +
    selectedArabicUrduFontClassSubstr +
    selectedBaseFontClassSubstr;

  useEffect(() => {
    setSelectedFontClass(typographyRef.current.font_set);
  }, [typographyRef]);

  /** adjSelectedFontClass reshapes the font class if Graphite is absent. */
  const adjSelectedFontClass = isGraphite
    ? typographyRef.current.font_set
    : typographyRef.current.font_set.replace(
        /Pankosmia-AwamiNastaliq(.*)Pankosmia-NotoNastaliqUrdu/gi,
        "Pankosmia-NotoNastaliqUrdu",
      );

  // Font Settings Changes
  useEffect(() => {
    if (
      fontSetStr !== "fonts-" &&
      typographyRef.current.font_set !== fontSetStr
    ) {
      postEmpty(`/api/settings/typography/${fontSetStr}/medium/ltr`).then();
      setSelectedFontClass(fontSetStr);
    }
  }, [fontSetStr, typographyRef]);

  // All available font-feature-settings (Ffs)
  const [ffsArr, setFfsArr] = useState([]);
  useEffect(() => {
    if (!ffsArr.length) {
      setFfsArr(
        isGraphite
          ? fontFeatureSettings
          : fontFeatureSettings.filter((f) => f.name !== "Awami Nastaliq"),
      );
    }
  }, [isGraphite, ffsArr.length]);

  /** Unicode ranges for RegEx by script type for editable examples */
  const unicodeRanges = [
    {
      name: "Hebrew",
      id: "hebrew",
      unicode_range: "\\u{0590}-\\u{05FF}\\u{FB00}-\\u{FB4F}",
    },
    {
      name: "Greek",
      id: "greek",
      unicode_range:
        "\\u{0370}-\\u{03FF}\\u{1F00}-\\u{1FFF}\\u{10140}-\\u{1018F}",
    },
    {
      name: "Myanmar",
      id: "myanmar",
      unicode_range:
        "\\u{1000}-\\u{109F}\\u{AA60}-\\u{AA7F}\\u{A9E0}-\\u{A9FF}\\u{116D0}-\\u{116FF}\\u{A900}-\\u{A92F}",
    },
    {
      name: "Arabic/Urdu",
      id: "arabic-urdu",
      unicode_range:
        "\\u{0600}-\\u{06FF}\\u{0750}-\\u{077F}\\u{FB50}-\\u{FDFF}\\u{FE70}-\\u{FEFF}\\u{08A0}-\\u{08FF}\\u{0870}-\\u{089F}\\u{10EC0}-\\u{10EFF}",
    },
    { name: "Base", id: "base", unicode_range: "" },
  ];

  /** Defaults per script */
  const isBaseDefault =
    selectedBaseFontClassSubstr.toString() === "Pankosmia-Gentium";
  const isGreekDefault =
    selectedGreekFontClassSubstr.toString() === "Pankosmia-Cardo";
  const isHebrewDefault =
    selectedHebrewFontClassSubstr.toString() === "Pankosmia-EzraSIL";
  const arabicUrduIdStr = selectedArabicUrduFontClassSubstr.toString();
  const isArabicUrduDefault =
    arabicUrduIdStr === "Pankosmia-AwamiNastaliqPankosmia-NotoNastaliqUrdu" ||
    // Without Graphite every Awami weight renders as Noto Nastaliq Urdu
    (!isGraphite && arabicUrduIdStr.startsWith("Pankosmia-AwamiNastaliq"));
  const isMyanmarDefault =
    selectedMyanmarFontClassSubstr.toString() === "Pankosmia-Padauk";

  // (2) Everything at factory settings?
  const isAllDefault =
    isBaseDefault &&
    isGreekDefault &&
    isHebrewDefault &&
    isArabicUrduDefault &&
    isMyanmarDefault;

  /** Reset handlers */
  const handleClickBase = () => {
    setSelectedBaseFontClassSubstr("Pankosmia-Gentium");
    setBaseFfsId("Gentium");
    setBaseFontDisplayName("Gentium 7.000");
    setBaseFontName("Pankosmia-Gentium");
  };
  const handleClickGreek = () => {
    setSelectedGreekFontClassSubstr("Pankosmia-Cardo");
    setGreekFontDisplayName("Cardo 1.0451");
    setGreekFontName("Pankosmia-Cardo");
  };
  const handleClickHebrew = () => {
    setSelectedHebrewFontClassSubstr("Pankosmia-EzraSIL");
    setHebrewFontDisplayName("Ezra SIL 2.51");
    setHebrewFontName("Pankosmia-Ezra SIL");
  };
  const handleClickArabicUrdu = () => {
    setSelectedArabicUrduFontClassSubstr(
      "Pankosmia-AwamiNastaliqPankosmia-NotoNastaliqUrdu",
    );
    setArabicUrduFontDisplayName(
      isGraphite ? "Awami Nastaliq 3.400" : "Noto Nastaliq Urdu 4.000",
    );
    setArabicUrduFontName("Pankosmia-Awami Nastaliq");
  };
  const handleClickMyanmar = () => {
    setSelectedMyanmarFontClassSubstr("Pankosmia-Padauk");
    setMyanmarFfsId("Padauk");
    setMyanmarFontDisplayName("Padauk 6.000");
    setMyanmarFontName("Pankosmia-Padauk");
  };
  const handleClickAll = () => {
    if (!isBaseDefault) handleClickBase();
    if (!isGreekDefault) handleClickGreek();
    if (!isHebrewDefault) handleClickHebrew();
    if (!isArabicUrduDefault) handleClickArabicUrdu();
    if (!isMyanmarDefault) handleClickMyanmar();
  };

  // (1) Tooltip lists only the scripts that are not at factory settings
  const nonDefaultRows = [
    !isBaseDefault && {
      label: "pages:core-settings:base_font",
      value: "Gentium",
    },
    !isGreekDefault && {
      label: "pages:core-settings:select_greekscript",
      value: "Cardo",
    },
    !isHebrewDefault && {
      label: "pages:core-settings:select_hebrewscript",
      value: "Ezra SIL",
    },
    !isArabicUrduDefault && {
      label: "pages:core-settings:select_arabicurduscript",
      value:
        "Awami Nastaliq" +
        (!isGraphite
          ? " -- " +
            doI18n("pages:core-settings:replace_awami", i18nRef.current)
          : ""),
    },
    !isMyanmarDefault && {
      label: "pages:core-settings:select_myanmarscript",
      value: "Padauk",
    },
  ].filter(Boolean);

  const resetAllTooltip = isAllDefault ? (
    ""
  ) : (
    <Fragment>
      {nonDefaultRows.map((row, i) => (
        <Fragment key={row.label}>
          {i > 0 && (
            <>
              <br />
              <br />
            </>
          )}
          {doI18n(row.label, i18nRef.current)}: {row.value}
        </Fragment>
      ))}
    </Fragment>
  );

  const isAwami =
    arabicUrduIdStr !== "" && arabicUrduIdStr !== "Pankosmia-NotoNaskhArabic";

  // (5) Without Graphite, Awami is replaced by Noto Nastaliq Urdu, so preview in Noto
  const arabicUrduPreviewFontName =
    !isGraphite && arabicUrduFontName.toString().includes("Awami Nastaliq")
      ? NOTO_NASTALIQ_NAME
      : arabicUrduFontName.toString();

  const blendedFontArabicUrduSelectionProps = {
    isGraphite,
    isFirefox,
    selectedArabicUrduFontClassSubstr,
    setSelectedArabicUrduFontClassSubstr,
    arabicUrduFontName,
    arabicUrduPreviewFontName,
    setArabicUrduFontName,
    webFontsArabicUrdu,
    arabicUrduFontDisplayName,
    setArabicUrduFontDisplayName,
    ffsArr,
    unicodeRanges,
    adjSelectedFontClass,
    isArabicUrduDefault,
    isAwami,
    handleClickArabicUrdu,
  };
  const blendedFontMyanmarSelectionProps = {
    isGraphite,
    selectedMyanmarFontClassSubstr,
    setSelectedMyanmarFontClassSubstr,
    myanmarFontName,
    setMyanmarFontName,
    webFontsMyanmar,
    myanmarFfsId,
    setMyanmarFfsId,
    myanmarFontDisplayName,
    setMyanmarFontDisplayName,
    ffsArr,
    unicodeRanges,
    adjSelectedFontClass,
    isMyanmarDefault,
    handleClickMyanmar,
  };
  const blendedFontGreekSelectionProps = {
    selectedGreekFontClassSubstr,
    setSelectedGreekFontClassSubstr,
    greekFontName,
    setGreekFontName,
    webFontsGreek,
    greekFontDisplayName,
    setGreekFontDisplayName,
    unicodeRanges,
    adjSelectedFontClass,
    isGreekDefault,
    handleClickGreek,
  };
  const blendedFontHebrewSelectionProps = {
    selectedHebrewFontClassSubstr,
    setSelectedHebrewFontClassSubstr,
    hebrewFontName,
    setHebrewFontName,
    webFontsHebrew,
    hebrewFontDisplayName,
    setHebrewFontDisplayName,
    unicodeRanges,
    adjSelectedFontClass,
    isHebrewDefault,
    handleClickHebrew,
  };
  const blendedFontBaseSelectionProps = {
    isGraphite,
    selectedBaseFontClassSubstr,
    setSelectedBaseFontClassSubstr,
    selectedHebrewFontClassSubstr,
    selectedGreekFontClassSubstr,
    selectedMyanmarFontClassSubstr,
    selectedArabicUrduFontClassSubstr,
    baseFontName,
    setBaseFontName,
    webFontsBase,
    baseFfsId,
    setBaseFfsId,
    baseFontDisplayName,
    setBaseFontDisplayName,
    ffsArr,
    unicodeRanges,
    adjSelectedFontClass,
    isBaseDefault,
    handleClickBase,
  };

  const fontTabs = [
    {
      id: "base",
      label: "pages:core-settings:base_font",
      fonts: webFontsBase,
      selectedId: selectedBaseFontClassSubstr,
      fontName: baseFontName,
    },
    {
      id: "greek",
      label: "pages:core-settings:select_greekscriptfont",
      fonts: webFontsGreek,
      selectedId: selectedGreekFontClassSubstr,
      fontName: greekFontName,
    },
    {
      id: "hebrew",
      label: "pages:core-settings:select_hebrewscriptfont",
      fonts: webFontsHebrew,
      selectedId: selectedHebrewFontClassSubstr,
      fontName: hebrewFontName,
    },
    {
      id: "arabicUrdu",
      label: "pages:core-settings:select_arabicurduscriptfont",
      fonts: webFontsArabicUrdu,
      selectedId: selectedArabicUrduFontClassSubstr,
      fontName: arabicUrduPreviewFontName,
    },
    {
      id: "myanmar",
      label: "pages:core-settings:select_myanmarscriptfont",
      fonts: webFontsMyanmar,
      selectedId: selectedMyanmarFontClassSubstr,
      fontName: myanmarFontName,
    },
  ];

  const sections = {
    base: {
      title: "pages:core-settings:base_font",
      el: <BlendedFontBaseSelection {...blendedFontBaseSelectionProps} />,
    },
    greek: {
      title: "pages:core-settings:select_greekscript",
      el: <BlendedFontGreekSelection {...blendedFontGreekSelectionProps} />,
    },
    hebrew: {
      title: "pages:core-settings:select_hebrewscript",
      el: <BlendedFontHebrewSelection {...blendedFontHebrewSelectionProps} />,
    },
    arabicUrdu: {
      title: "pages:core-settings:select_arabicurduscript",
      el: (
        <BlendedFontArabicUrduSelection
          {...blendedFontArabicUrduSelectionProps}
        />
      ),
    },
    myanmar: {
      title: "pages:core-settings:select_myanmarscript",
      el: <BlendedFontMyanmarSelection {...blendedFontMyanmarSelectionProps} />,
    },
  };

  return (
    <Box sx={{ display: "flex", mt: 2, minHeight: "500px" }}>
      {/* Sidebar */}
      <Box
        sx={{
          width: 250,
          borderRight: 1,
          borderColor: "divider",
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" component="div" sx={{ fontWeight: "bold" }}>
            Fonts for scripts
          </Typography>
          <Tooltip title={resetAllTooltip} placement="right" arrow>
            {/* span wrapper so the tooltip works and MUI doesn't warn on a disabled button */}
            <span>
              <Button
                variant="outlined"
                size="small"
                startIcon={<RestoreIcon />}
                onClick={handleClickAll}
                disabled={isAllDefault}
                sx={{ mt: 1, textTransform: "none" }}
              >
                {doI18n(
                  "pages:core-settings:reset_font_selection",
                  i18nRef.current,
                )}
              </Button>
            </span>
          </Tooltip>
        </Box>
        <List>
          {fontTabs.map((tab) => {
            const selectedFont = tab.fonts.find(
              (f) => f.id === tab.selectedId.toString(),
            );
            // (4) No version number in the sidebar
            const displayName = selectedFont
              ? stripVersion(selectedFont.display_name)
              : "";
            return (
              <ListItem key={tab.id} disablePadding>
                <ListItemButton
                  selected={selectedTab === tab.id}
                  onClick={() => setSelectedTab(tab.id)}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    py: 1,
                  }}
                >
                  <Box sx={{ display: "flex", flexDirection: "column" }}>
                    <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                      {doI18n(tab.label, i18nRef.current)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {displayName}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      ml: 1,
                      fontFamily: tab.fontName.toString(),
                      alignSelf: "center",
                    }}
                  >
                    {selectedFont ? selectedFont.example : ""}
                  </Typography>
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, p: 3, minWidth: 0 }}>
        <Stack spacing={3}>
          <h2>{doI18n(sections[selectedTab].title, i18nRef.current)}</h2>
          <Box>{fontSetStr !== "fonts-" && sections[selectedTab].el}</Box>
        </Stack>
      </Box>
    </Box>
  );
}

BlendedFontsPage.propTypes = {
  /** Font Menu */
  fontMenu: PropTypes.string,
  /** Set Font Menu */
  setFontMenu: PropTypes.func,
  /** Is Rendering in Graphite? */
  isGraphite: PropTypes.bool.isRequired,
};
