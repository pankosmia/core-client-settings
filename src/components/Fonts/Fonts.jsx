import {
  useState,
  useEffect,
  useContext,
  useMemo,
  useCallback,
  Fragment,
} from "react";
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
import { stripVersion } from "./helpers/fontFamilies";
import {
  SCRIPTS,
  SCRIPT_KEYS,
  FONT_SET_ORDER,
  BASE_FONTS,
  buildScriptFontLists,
  buildArabicUrduFonts,
  getDefaultFont,
} from "./helpers/scriptFonts";
import FontScriptSelection from "./FontScriptSelection";
import ArabicUrduGraphiteNotice from "./ArabicUrduGraphiteNotice";
import useSavedFeatures from "./helpers/useSavedFeatures";
import ConfirmResetDialog from "./ConfirmResetDialog";

const NOTO_NASTALIQ_NAME = "Pankosmia-Noto Nastaliq Urdu";

/** Font class substring, font name and display name per script */
const initialScriptState = () =>
  Object.fromEntries(
    SCRIPT_KEYS.map((key) => [key, { substr: "", name: [], displayName: [] }]),
  );

export default function Fonts({ isGraphite }) {
  const { typographyRef } = useContext(typographyContext);
  const { i18nRef } = useContext(I18nContext);

  // Saved font-feature values (user_settings), common across each family's weights
  const savedFeatures = useSavedFeatures(typographyRef);

  const [isResetAllOpen, setIsResetAllOpen] = useState(false);
  const [scriptState, setScriptState] = useState(initialScriptState);
  const updateScript = useCallback(
    (key, patch) =>
      setScriptState((prev) => ({
        ...prev,
        [key]: { ...prev[key], ...patch },
      })),
    [],
  );
  const [selectedFontClass, setSelectedFontClass] = useState("");
  const [selectedTab, setSelectedTab] = useState("base");
  const [fontClassIdsArr, setFontClassIdsArr] = useState([]);

  const isFirefox = useAssumeGraphite({});

  /** Label for the "use the base font" entry in each script list */
  const baseFallbackLabel = `${doI18n("pages:core-settings:base_font", i18nRef.current)} (${scriptState.base.displayName})`;

  const scriptLists = useMemo(
    () => buildScriptFontLists(baseFallbackLabel),
    [baseFallbackLabel],
  );
  const arabicUrduFonts = useMemo(
    () => buildArabicUrduFonts(isGraphite, baseFallbackLabel),
    [isGraphite, baseFallbackLabel],
  );
  const fontLists = useMemo(
    () => ({ base: BASE_FONTS, ...scriptLists, arabicUrdu: arabicUrduFonts }),
    [scriptLists, arabicUrduFonts],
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
    if (scriptState.base.substr.toString() !== "") return;
    const pick = (list) =>
      list.filter((item) => fontClassIdsArr.includes(item.id));

    // Hebrew, Greek, Myanmar
    ["hebrew", "greek", "myanmar"].forEach((key) => {
      const picked = pick(fontLists[key]);
      updateScript(key, {
        substr: picked.map((f) => f.id),
        displayName: picked.map((f) => f.display_name),
        name: picked.map((f) => f.name),
      });
    });

    // Arabic/Urdu (Awami Nastaliq requires Graphite)
    const arabicUrduIds = fontLists.arabicUrdu.map((f) => f.id);
    const awamiToAdj = fontClassIdsArr.filter((item) =>
      item.includes("AwamiNastaliq"),
    );
    const arabicUrduIdAdj =
      awamiToAdj.toString() !== ""
        ? awamiToAdj + "Pankosmia-NotoNastaliqUrdu"
        : fontClassIdsArr.filter((item) => arabicUrduIds.includes(item));
    const arabicUrduId =
      arabicUrduIdAdj === "Pankosmia-NotoNastaliqUrdu" ? "" : arabicUrduIdAdj;
    const arabicUrdu = fontLists.arabicUrdu.filter(
      (f) => f.id === arabicUrduId.toString(),
    );
    updateScript("arabicUrdu", {
      substr: arabicUrduId,
      displayName: arabicUrdu.map((f) => f.display_name),
      name: arabicUrdu.map((f) => f.name),
    });

    // Base (fallback font added except where a Gentium font is selected)
    const baseGentiums = BASE_FONTS.filter((i) =>
      i.name.includes("Gentium"),
    ).map((f) => f.id);
    const baseOthers = BASE_FONTS.filter(
      (i) => !i.name.includes("Gentium"),
    ).map((f) => f.id);
    const idsArrAdj = fontClassIdsArr.join("Pankosmia-Gentium,").split(",");
    const baseIdToAdj = baseOthers.filter((i) => idsArrAdj.includes(i));
    const baseGentiumId = baseGentiums.filter((i) =>
      fontClassIdsArr.includes(i),
    );
    const baseId = baseIdToAdj.length !== 0 ? baseIdToAdj : baseGentiumId;
    const base = BASE_FONTS.filter((f) => f.id === baseId.toString());
    updateScript("base", {
      substr: baseId,
      displayName: base.map((f) => f.display_name),
      name: base.map((f) => f.name),
    });
  }, [fontClassIdsArr, scriptState.base.substr, fontLists, updateScript]);

  const fontSetStr =
    "fonts-" + FONT_SET_ORDER.map((key) => scriptState[key].substr).join("");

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

  /** Defaults per script */
  const defaults = Object.fromEntries(
    SCRIPT_KEYS.map((key) => [key, getDefaultFont(fontLists[key])]),
  );
  const isDefault = Object.fromEntries(
    SCRIPT_KEYS.map((key) => {
      const idStr = scriptState[key].substr.toString();
      return [
        key,
        idStr === defaults[key].id ||
          Boolean(SCRIPTS[key].alsoDefault?.(idStr, isGraphite)),
      ];
    }),
  );

  // Everything at factory settings?
  const isAllDefault = SCRIPT_KEYS.every((key) => isDefault[key]);

  /** Reset handlers */
  const resetScript = (key) => {
    const d = defaults[key];
    updateScript(key, {
      substr: d.id,
      displayName: d.display_name,
      name: d.name,
    });
  };
  const handleClickAll = () => {
    SCRIPT_KEYS.forEach((key) => {
      if (!isDefault[key]) resetScript(key);
    });
  };

  const replaceAwamiNote = !isGraphite
    ? " -- " + doI18n("pages:core-settings:replace_awami", i18nRef.current)
    : "";

  // Tooltip lists only the scripts that are not at factory settings
  const nonDefaultRows = SCRIPT_KEYS.filter((key) => !isDefault[key]).map(
    (key) => ({
      label: SCRIPTS[key].sectionTitle,
      value:
        defaults[key].family +
        (defaults[key].isSayRegular
          ? " " +
            doI18n("pages:core-settings:font_weight_regular", i18nRef.current)
          : "") +
        (key === "arabicUrdu" ? replaceAwamiNote : ""),
    }),
  );

  const resetAllTooltip = isAllDefault ? (
    ""
  ) : (
    <Fragment>
      {nonDefaultRows.map((row, i) => (
        <Fragment key={row.label}>
          {i > 0 && (
            <>
              <br />
            </>
          )}
          {doI18n(row.label, i18nRef.current)}: {row.value}
        </Fragment>
      ))}
    </Fragment>
  );

  const arabicUrduIdStr = scriptState.arabicUrdu.substr.toString();
  const isAwami =
    arabicUrduIdStr !== "" && arabicUrduIdStr !== "Pankosmia-NotoNaskhArabic";

  // Without Graphite, Awami is replaced by Noto Nastaliq Urdu, so preview in Noto
  const arabicUrduFontNameStr = scriptState.arabicUrdu.name.toString();
  const arabicUrduPreviewFontName =
    !isGraphite && arabicUrduFontNameStr.includes("Awami Nastaliq")
      ? NOTO_NASTALIQ_NAME
      : arabicUrduFontNameStr;

  /** Script-specific props beyond the shared ones */
  const overrides = {
    base: {
      excludedRanges: ["hebrew", "greek", "myanmar", "arabicUrdu"]
        .map((key) =>
          String(scriptState[key].substr ?? "") === ""
            ? ""
            : SCRIPTS[key].unicodeRange,
        )
        .join(""),
    },
    arabicUrdu: {
      previewFontFamily: `${arabicUrduPreviewFontName}, 'Pankosmia-Noto Nastaliq Urdu'`,
      // Without Graphite every Awami weight renders as Noto Nastaliq Urdu, so weights don't apply
      hideWeights: !isGraphite && isAwami,
      selectStyle: {
        lineHeight: scriptState.arabicUrdu.displayName
          .toString()
          .includes("Awami Nastaliq")
          ? "1.75"
          : "",
      },
      defaultFontLabel: isGraphite
        ? "Awami Nastaliq"
        : `Awami Nastaliq ${doI18n("pages:core-settings:replaced", i18nRef.current)}`,
      restoreTooltip: [
        "Awami Nastaliq",
        !isGraphite && " -- ",
        !isGraphite &&
          doI18n("pages:core-settings:replace_awami", i18nRef.current),
        !isGraphite &&
          isFirefox &&
          doI18n("pages:core-settings:graphite_is_off", i18nRef.current),
      ]
        .filter(Boolean)
        .join(" "),
      extraChildren: isAwami && !isGraphite && (
        <ArabicUrduGraphiteNotice
          isFirefox={isFirefox}
          adjSelectedFontClass={adjSelectedFontClass}
        />
      ),
    },
  };

  const sidebarFontName = (key) =>
    key === "arabicUrdu" ? arabicUrduPreviewFontName : scriptState[key].name;

  const selected = SCRIPTS[selectedTab];
  const selectedState = scriptState[selectedTab];

  return (
    <Box sx={{ display: "flex", my: 0, py: 0, minHeight: "500px" }}>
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
        <Box>
          <Typography variant="h6" component="div" sx={{ fontWeight: "bold" }}>
            {doI18n("pages:core-settings:fonts_for_scripts", i18nRef.current)}
          </Typography>
          <Tooltip title={resetAllTooltip} placement="right" arrow>
            {/* span wrapper so the tooltip works and MUI doesn't warn on a disabled button */}
            <span>
              <Button
                variant="outlined"
                size="small"
                startIcon={<RestoreIcon />}
                onClick={() => setIsResetAllOpen(true)}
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
          <ConfirmResetDialog
            isOpen={isResetAllOpen}
            onClose={() => setIsResetAllOpen(false)}
            onConfirm={handleClickAll}
            titleKey="reset_font_selection_title"
            descriptionKey="reset_font_selection_description"
            resetKey="reset_font_selection_reset"
          />
        </Box>
        <List>
          {SCRIPT_KEYS.map((key) => {
            const selectedFont = fontLists[key].find(
              (f) => f.id === scriptState[key].substr.toString(),
            );
            // No version number in the sidebar
            const displayName = selectedFont
              ? stripVersion(selectedFont.display_name)
              : "";
            return (
              <ListItem key={key} disablePadding>
                <ListItemButton
                  selected={selectedTab === key}
                  onClick={() => setSelectedTab(key)}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    py: 1,
                  }}
                >
                  <Box sx={{ display: "flex", flexDirection: "column" }}>
                    <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                      {doI18n(SCRIPTS[key].tabLabel, i18nRef.current)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {displayName}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      ml: 1,
                      fontFamily: sidebarFontName(key).toString(),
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
      <Box sx={{ flexGrow: 1, px: 2, py: 0, minWidth: 0 }}>
        <Stack spacing={0}>
          <Typography
            variant="h6"
            component="div"
            sx={{ fontWeight: "bold", mb: 0 }}
          >
            {doI18n(selected.sectionTitle, i18nRef.current)}
          </Typography>
          <Box>
            {fontSetStr !== "fonts-" && (
              <FontScriptSelection
                // key: a remount per tab, as when each script had its own component
                key={selectedTab}
                script={selected}
                fonts={fontLists[selectedTab]}
                selectedId={selectedState.substr}
                fontName={selectedState.name}
                savedFeatures={savedFeatures}
                onUpdate={(patch) => updateScript(selectedTab, patch)}
                isGraphite={isGraphite}
                ffsArr={ffsArr}
                adjSelectedFontClass={adjSelectedFontClass}
                isDefault={isDefault[selectedTab]}
                onReset={() => resetScript(selectedTab)}
                {...overrides[selectedTab]}
              />
            )}
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}

Fonts.propTypes = {
  /** Font Menu */
  fontMenu: PropTypes.string,
  /** Set Font Menu */
  setFontMenu: PropTypes.func,
  /** Is Rendering in Graphite? */
  isGraphite: PropTypes.bool.isRequired,
};
