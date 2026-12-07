import { useEffect, useContext, useMemo, useState, useRef } from "react";
import PropTypes from "prop-types";
import { Box, Stack, Tooltip } from "@mui/material";
import RestoreIcon from "@mui/icons-material/Restore";
import { postEmpty } from "pankosmia-lib/http";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext as I18nContext } from "pankosmia-rcl";
import { useDetectDir } from "font-detect-rhl";
import { renderToString } from "react-dom/server";
import UsePrevious from "../helpers/UsePrevious";
import {
  getAffectedStrings,
  getFeatureDefaults,
  LATIN_HIGHLIGHT_RANGE,
} from "../helpers/featureHighlight";
import FontFamilyWeightSelect from "./FontFamilyWeightSelect";
import HighlightedPreview from "./HighlightedPreview";
import FontFeaturesBase from "./FontFeaturesBase";
import useRemainingHeight from "../helpers/useRemainingHeight";

export default function BlendedFontBaseSelection(props) {
  const { i18nRef } = useContext(I18nContext);
  const {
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
  } = props;

  // Available font font-feature-setting (Ffs) by selection
  const [baseFfsArr, setBaseFfsArr] = useState([]);

  // Default settings (ideally the user's last settings, eventually, maybe...)
  const [baseFontSettings, setBaseFontSettings] = useState([]);

  // Font-feature-settings CSS (string for application in css)
  const [baseFfsCss, setBaseFfsCss] = useState("");

  // Active feature
  const [activeFeature, setActiveFeature] = useState("");

  const [featureOptionsEl, setFeatureOptionsEl] = useState(null);
  const [optionsMaxHeight, recomputeOptionsHeight] = useRemainingHeight(
    featureOptionsEl,
    {
      bottomGap: 24,
      min: 160,
    },
  );

  // Example text
  const [exampleBase, setExampleBase] = useState(
    "Au commencement... / In the beginning...",
  );

  /** INITIAL options array */
  useEffect(() => {
    setBaseFfsArr(ffsArr.filter((item) => baseFfsId.includes(item.name)));
  }, [ffsArr, baseFfsId]);

  // Skips one run of the "which feature changed?" effect after a font change
  const skipFeatureDiffRef = useRef(false);

  /** Put feature state back to the defaults for the font with this id */
  const resetFeatureState = (id) => {
    const settingId = webFontsBase
      .filter((f) => f.id === id)
      .map((f) => f.settings_id);
    const fontFfsArr = ffsArr.filter((item) => settingId.includes(item.name));
    skipFeatureDiffRef.current = true;
    setBaseFfsArr(fontFfsArr);
    setBaseFontSettings(getFeatureDefaults(fontFfsArr, isGraphite));
    setBaseFfsCss("");
    setActiveFeature("");
  };

  /** Font or weight selected (both dropdowns call this with an id) */
  const handleSelectBase = (id) => {
    const font = webFontsBase.filter((f) => f.id === id);
    setSelectedBaseFontClassSubstr(id);
    setBaseFfsId(font.map((f) => f.settings_id));
    setBaseFontDisplayName(font.map((f) => f.display_name));
    setBaseFontName(font.map((f) => f.name));
    resetFeatureState(id);
  };

  const ffsBaseFontName = baseFontName
    .toString()
    .replace("Pankosmia-", "")
    .replace(/ /g, "_");

  /** Build CSS string and post changed features */
  useEffect(() => {
    if (baseFontSettings.length === 0) return;
    const jsx = baseFontSettings.map((obj, index) => (
      <div key={index}>
        {" "}
        ~{obj.name}~ {obj.value},
      </div>
    ));
    // convert jsx return to string and remove html tags and attributes (e.g., div's)
    const str = renderToString(jsx)
      .replace(/(<([^>]+)>)/gi, "")
      .replace(/~/gm, '"');
    // remove the last comma, change ~ to "
    const next = str.substring(0, str.length - 1).replace(/~/gm, '"');
    const nextArr = next.split(",");
    if (baseFfsCss !== "") {
      const prevArr = baseFfsCss.split(",");
      for (let i = 0; i < prevArr.length; i++) {
        if (nextArr[i] !== prevArr[i]) {
          const ffsStr = renderToString(nextArr[i])
            .replace(" &quot;", "")
            .replace("&quot; ", "/");
          postEmpty(
            `/api/settings/typography-feature/${ffsBaseFontName}/${ffsStr}`,
          ).then();
        }
      }
    }
    setBaseFfsCss(next);
  }, [baseFfsCss, baseFontSettings, ffsBaseFontName]);

  /** Find the feature that was just changed */
  const prevSettings = UsePrevious(baseFontSettings);
  useEffect(() => {
    if (skipFeatureDiffRef.current) {
      skipFeatureDiffRef.current = false;
      return;
    }
    if (!baseFontSettings.length) return;
    const baseline =
      prevSettings && prevSettings.length
        ? prevSettings
        : getFeatureDefaults(baseFfsArr, isGraphite);
    const changed = baseFontSettings.find((s, i) => {
      const before = baseline[i];
      return (
        before &&
        before.name === s.name &&
        String(before.value) !== String(s.value)
      );
    });
    if (changed) setActiveFeature(changed.name);
  }, [baseFontSettings, prevSettings, baseFfsArr, isGraphite]);

  /** Unicode range for a script, or "" when that script uses the base font */
  const rangeFor = (scriptName, selectedId) =>
    String(selectedId ?? "") === ""
      ? ""
      : unicodeRanges
          .filter((item) => item.name === scriptName)
          .map((script) => script.unicode_range)
          .join("");

  /** Scripts with their own font are removed from the base example text */
  const excludedRanges = [
    rangeFor("Hebrew", selectedHebrewFontClassSubstr),
    rangeFor("Greek", selectedGreekFontClassSubstr),
    rangeFor("Myanmar", selectedMyanmarFontClassSubstr),
    rangeFor("Arabic/Urdu", selectedArabicUrduFontClassSubstr),
  ].join("");

  const regexBase = excludedRanges
    ? RegExp(`[${excludedRanges}]`, "ugm")
    : null;

  const handleExampleBase = (event) => {
    const value = event.target.value;
    setExampleBase(regexBase ? value.replace(regexBase, "") : value);
  };

  const baseFontSize = "100%"; //old Fallback used to be 125%. Check 150%.
  const baseLineHeight = "normal"; //old Fallback used to be 1.4. Check 1.2.

  const highlightStrings = useMemo(
    () =>
      getAffectedStrings(
        baseFfsArr,
        isGraphite,
        activeFeature,
        LATIN_HIGHLIGHT_RANGE,
      ),
    [baseFfsArr, isGraphite, activeFeature],
  );

  const MATCH_NOTHING = /[^\s\S]/gu; // "a character that is neither whitespace nor non-whitespace": no such character exists

  const fontFeaturesBaseProps = {
    baseFontSettings, // [] then default then selected
    setBaseFontSettings,
    ffsId: baseFfsId,
    fontName: baseFontName,
    fontDisplayName: baseFontDisplayName,
    fontSize: baseFontSize,
    lineHeight: baseLineHeight,
    isGraphite,
    ffsArr: baseFfsArr, // Options
    exampleRegex: regexBase || MATCH_NOTHING,
    setExampleBase,
    optionsContainer: featureOptionsEl,
  };

  const exampleBaseDir = useDetectDir({
    text: exampleBase,
    isMarkup: false,
    ratioThreshold: 0.51,
  });
  const showBaseFeatures = baseFfsArr.length > 0;

  // Add Gentium if "baseFontName" is not 'Pankosmia-Gentium' or 'Pankosmia-Gentium Book'.
  const baseExampleFontName = baseFontName
    .toString()
    .includes("Pankosmia-Gentium")
    ? baseFontName
    : `${baseFontName}, 'Pankosmia-Gentium'`;

  return (
    <Stack spacing={3}>
      <FontFamilyWeightSelect
        webFonts={webFontsBase}
        selectedId={selectedBaseFontClassSubstr}
        onSelect={handleSelectBase}
        idPrefix="select-base"
        fontLabel={doI18n("pages:core-settings:base_font", i18nRef.current)}
        adjSelectedFontClass={adjSelectedFontClass}
        weightChildren={
          showBaseFeatures && (
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <FontFeaturesBase {...fontFeaturesBaseProps} />
            </Box>
          )
        }
      >
        {!isBaseDefault && (
          <Tooltip title="Gentium" placement="right" arrow>
            <RestoreIcon
              color="secondary"
              sx={{ cursor: "pointer" }}
              style={{ paddingLeft: "9px", margin: "auto 0" }}
              onClick={() => {
                handleClickBase();
                resetFeatureState("Pankosmia-Gentium");
              }}
            />
          </Tooltip>
        )}
      </FontFamilyWeightSelect>
      <HighlightedPreview
        id="exampleBase"
        value={exampleBase}
        onChange={handleExampleBase}
        fontFamily={baseFontName}
        fontSize={baseFontSize}
        lineHeight={baseLineHeight}
        direction={exampleBaseDir}
        fontFeatureSettings={baseFfsCss}
        highlightStrings={highlightStrings}
        onResize={recomputeOptionsHeight}
        defaultHeight="clamp(6.25rem, 9vh, 6.25rem)"
        defaultMinHeight="6.25rem"
      />
      {/* Feature options appear here when "+" is clicked */}
      <Box
        ref={setFeatureOptionsEl}
        sx={{
          maxHeight: optionsMaxHeight ?? "40vh",
          overflowY: "auto",
          overscrollBehavior: "contain", // scrolling past the end doesn't scroll the page
          pr: 1,
        }}
      />
    </Stack>
  );
}

BlendedFontBaseSelection.propTypes = {
  /** Is Rendering in Graphite? */
  isGraphite: PropTypes.bool.isRequired,
  /** Selected Base Font Class Substring */
  selectedBaseFontClassSubstr: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.array,
  ]),
  /** Set Selected Base Font Class Substring */
  setSelectedBaseFontClassSubstr: PropTypes.func.isRequired,
  /** Selected Hebrew Font Class Substring */
  selectedHebrewFontClassSubstr: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.array,
  ]),
  /** Selected Greek Font Class Substring */
  selectedGreekFontClassSubstr: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.array,
  ]),
  /** Selected Myanmar Font Class Substring */
  selectedMyanmarFontClassSubstr: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.array,
  ]),
  /** Selected ArabicUrdu Font Class Substring */
  selectedArabicUrduFontClassSubstr: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.array,
  ]),
  /** Base Font Name */
  baseFontName: PropTypes.string,
  /** Set Base Font Name */
  setBaseFontName: PropTypes.func.isRequired,
  /** Available Base Fonts */
  webFontsBase: PropTypes.array.isRequired,
  /** Font-feature-settings (Ffs) id for settings lookup */
  baseFfsId: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
  /** Set Font-feature-settings (Ffs) id for settings lookup */
  setBaseFfsId: PropTypes.func.isRequired,
  /** Font Display Name for font-feature-settings heading */
  baseFontDisplayName: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
  /** Set Font Display Name for font-feature-settings heading */
  setBaseFontDisplayName: PropTypes.func.isRequired,
  /** Font Feature Settings Array (Options)*/
  ffsArr: PropTypes.array.isRequired, // Current unicode ranges always result in 'punc 2' (Latin); Removing that option for now (awamiFfsLessPunc)
  /** Unicode ranges for RegEx by script type for editable examples */
  unicodeRanges: PropTypes.array.isRequired,
  /** Is a font set for Base? */
  isBaseOn: PropTypes.bool.isRequired,
  /** Selected Font Class */
  adjSelectedFontClass: PropTypes.string.isRequired,
  /** Is Base Font set to Default? */
  isBaseDefault: PropTypes.bool.isRequired,
  /** Handle Click Base Font Reset to Default */
  handleClickBase: PropTypes.func.isRequired,
};
