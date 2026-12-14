import { useEffect, useContext, useMemo, useState, useRef } from "react";
import PropTypes from "prop-types";
import { Box, Stack, Tooltip } from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import WarningSharpIcon from "@mui/icons-material/WarningSharp";
import RestoreIcon from "@mui/icons-material/Restore";
import { postEmpty } from "pankosmia-lib/http";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext as I18nContext } from "pankosmia-rcl";
import { useDetectDir } from "font-detect-rhl";
import { renderToString } from "react-dom/server";
import UsePrevious from "../helpers/UsePrevious";
import { getAffectedStrings } from "../helpers/featureHighlight";
import useRemainingHeight from "../helpers/useRemainingHeight";
import FontFamilyWeightSelect from "./FontFamilyWeightSelect";
import HighlightedPreview from "./HighlightedPreview";
import FontFeaturesArabicUrdu from "./FontFeaturesArabicUrdu";

export default function BlendedFontArabicUrduSelection(props) {
  const { i18nRef } = useContext(I18nContext);
  const {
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
  } = props;

  const selectedIdStr = selectedArabicUrduFontClassSubstr.toString();

  // Available font font-feature-setting (Ffs) by selection
  const [arabicUrduFfsArr, setArabicUrduFfsArr] = useState([]);

  // Font-feature-settings (Ffs) id (for lookup)
  const [arabicUrduFfsId, setArabicUrduFfsId] = useState([]);

  // Default settings (ideally the user's last settings, eventually, maybe...)
  const [arabicUrduFontSettings, setArabicUrduFontSettings] = useState([]);

  // Font-feature-settings CSS (string for application in css)
  const [arabicUrduFfsCss, setArabicUrduFfsCss] = useState("");

  // Last feature changed by the user (drives preview highlighting)
  const [activeFeature, setActiveFeature] = useState("");

  // Feature options are portaled into this element, under the preview
  const [featureOptionsEl, setFeatureOptionsEl] = useState(null);
  const [optionsMaxHeight, recomputeOptionsHeight] = useRemainingHeight(
    featureOptionsEl,
    { bottomGap: 24, min: 160 },
  );

  // Example text
  const [exampleArabicUrdu, setExampleArabicUrdu] = useState(
    "في البدء كان الكلمة والكلمة كان عند الله وكان الكلمة الله.",
  );

  /** Ffs id and options array for a font id */
  const ffsForId = (id) => {
    const settingId = webFontsArabicUrdu
      .filter((font) => font.id === id)
      .map((font) => font.settings_id);
    return {
      settingId,
      fontFfsArr: ffsArr.filter((item) => settingId.includes(item.name)),
    };
  };

  /** INITIAL options array */
  useEffect(() => {
    // Arabic/Urdu (*** Pattern differs because Awami Nastaliq requires Graphite ***)
    const { settingId, fontFfsArr } = ffsForId(selectedIdStr);
    setArabicUrduFfsId(settingId);
    setArabicUrduFfsArr(fontFfsArr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ffsArr, selectedIdStr, webFontsArabicUrdu]);

  // Skips the "which feature changed?" check once, after a font change
  const skipFeatureDiffRef = useRef(false);

  /**
   * Reset feature state when the font changes (dropdown, weight, or restore).
   * Resets to [] (not defaults): FontFeaturesArabicUrdu fills its own defaults
   * from its reduced options list, and the CSS effect compares by position.
   */
  const resetFeatureState = (id) => {
    const { settingId, fontFfsArr } = ffsForId(id);
    skipFeatureDiffRef.current = true;
    setArabicUrduFfsId(settingId);
    setArabicUrduFfsArr(fontFfsArr);
    setArabicUrduFontSettings([]);
    setArabicUrduFfsCss("");
    setActiveFeature("");
  };

  /** Set SELECTED...
   *    - font class name substrings
   *    - reset font settings array and css string
   *    - font display name
   *    - font name
   *    - and where applicable:
   *        - font-feature-settings id (FfsId)
   *        - options array (FfsArr)
   */
  const handleSelectArabicUrdu = (id) => {
    const font = webFontsArabicUrdu.filter((f) => f.id === id);
    setSelectedArabicUrduFontClassSubstr(id);
    setArabicUrduFontDisplayName(font.map((f) => f.display_name));
    setArabicUrduFontName(font.map((f) => f.name));
    resetFeatureState(id);
  };

  const handleRestoreArabicUrdu = () => {
    handleClickArabicUrdu();
    resetFeatureState("Pankosmia-AwamiNastaliqPankosmia-NotoNastaliqUrdu");
  };

  const ffsArabicUrduFontName = arabicUrduFontName
    .toString()
    .replace("Pankosmia-", "")
    .replace(/ /g, "_");

  useEffect(() => {
    if (arabicUrduFontSettings.length !== 0) {
      const arabicUrduFfsJsx = arabicUrduFontSettings.map((obj, index) => (
        <div key={index}>
          {" "}
          ~{obj.name}~ {obj.value},
        </div>
      ));
      // convert jsx return to string and remove html tags and attributes (e.g., div's)
      const arabicUrduFfsStr = renderToString(arabicUrduFfsJsx)
        .replace(/(<([^>]+)>)/gi, "")
        .replace(/~/gm, '"');
      // remove the last comma, change ~ to "
      const arabicUrduFfsCssStrNext = arabicUrduFfsStr
        .substring(0, arabicUrduFfsStr.length - 1)
        .replace(/~/gm, '"');
      const nextArabicUrduFfsCssArr = arabicUrduFfsCssStrNext.split(",");
      if (arabicUrduFfsCss !== "") {
        const prevArabicUrduFfsCssArr = arabicUrduFfsCss.split(",");
        for (let i = 0; i < prevArabicUrduFfsCssArr.length; i++) {
          if (nextArabicUrduFfsCssArr[i] !== prevArabicUrduFfsCssArr[i]) {
            const ffsStr = renderToString(nextArabicUrduFfsCssArr[i])
              .replace(" &quot;", "")
              .replace("&quot; ", "/");
            postEmpty(
              `/api/settings/typography-feature/${ffsArabicUrduFontName}/${ffsStr}`,
            ).then();
          }
        }
      }
      setArabicUrduFfsCss(arabicUrduFfsCssStrNext);
    }
  }, [arabicUrduFfsCss, arabicUrduFontSettings, ffsArabicUrduFontName]);

  /** Find the feature the user just changed (compared by name, not position) */
  const prevSettings = UsePrevious(arabicUrduFontSettings);
  useEffect(() => {
    if (!arabicUrduFontSettings.length) return;
    // First non-empty settings after a reset are the defaults being filled in
    if (skipFeatureDiffRef.current) {
      skipFeatureDiffRef.current = false;
      return;
    }
    if (!prevSettings || !prevSettings.length) return;
    const changed = arabicUrduFontSettings.find((s) => {
      const before = prevSettings.find((p) => p.name === s.name);
      return before && String(before.value) !== String(s.value);
    });
    if (changed) setActiveFeature(changed.name);
  }, [arabicUrduFontSettings, prevSettings]);

  const unicodeRangeArabicUrdu =
    selectedIdStr === ""
      ? ""
      : unicodeRanges
          .filter((item) => item.name === "Arabic/Urdu")
          .map((script) => script.unicode_range)
          .join("");
  const neutralScope = " ";
  const regexArabicUrdu = RegExp(
    `[^(${unicodeRangeArabicUrdu}||${neutralScope})]`,
    "ugm",
  );

  const handleExampleArabicUrdu = (event) => {
    const result = event.target.value.replace(regexArabicUrdu, "");
    setExampleArabicUrdu(result);
  };

  const highlightStrings = useMemo(
    () =>
      getAffectedStrings(
        arabicUrduFfsArr,
        isGraphite,
        activeFeature,
        unicodeRangeArabicUrdu,
      ),
    [arabicUrduFfsArr, isGraphite, activeFeature, unicodeRangeArabicUrdu],
  );

  const arabicUrduFontSize = "100%";
  const arabicUrduLineHeight = "normal";

  const fontFeaturesArabicUrduProps = {
    arabicUrduFontSettings, // [] then default then selected
    setArabicUrduFontSettings,
    ffsId: arabicUrduFfsId,
    fontName: arabicUrduFontName,
    fontDisplayName: arabicUrduFontDisplayName,
    fontSize: arabicUrduFontSize,
    lineHeight: arabicUrduLineHeight,
    isGraphite,
    // ffsArr: arabicUrduFfsArr, // Removing wdsp and punc for now by using awamiFfsLessPuncAndSpacing.
    exampleRegex: regexArabicUrdu,
    setExampleArabicUrdu,
    optionsContainer: featureOptionsEl,
  };

  const exampleArabicUrduDir = useDetectDir({
    text: exampleArabicUrdu,
    isMarkup: false,
    ratioThreshold: 0.51,
  });

  const adjHeight = arabicUrduFontDisplayName
    .toString()
    .includes("Awami Nastaliq")
    ? "1.75"
    : "";

  const showArabicUrduFeatures = arabicUrduFfsArr.length > 0;
  const showArabicUrduTextArea = selectedIdStr.length !== 0;

  // Without Graphite every Awami weight renders as Noto Nastaliq Urdu, so weights don't apply
  const hideWeights = !isGraphite && isAwami;

  const notoNastaliq = doI18n("pages:core-settings:replaced", i18nRef.current);
  const DEFAULT_FONT = isGraphite
    ? "Awami Nastaliq"
    : `Awami Nastaliq ${notoNastaliq}`;

  return (
    <Stack spacing={3}>
      {showArabicUrduTextArea && (
        <HighlightedPreview
          id="exampleArabicUrdu"
          value={exampleArabicUrdu}
          onChange={handleExampleArabicUrdu}
          // Preview in Noto Nastaliq Urdu when Awami is replaced (no Graphite)
          fontFamily={`${arabicUrduPreviewFontName}, 'Pankosmia-Noto Nastaliq Urdu'`}
          fontSize={arabicUrduFontSize}
          lineHeight={arabicUrduLineHeight}
          direction={exampleArabicUrduDir}
          fontFeatureSettings={arabicUrduFfsCss}
          highlightStrings={highlightStrings}
          onResize={recomputeOptionsHeight}
          defaultHeight="clamp(3.75rem, 6vh, 3.75rem)"
          defaultMinHeight="3.75rem"
        />
      )}
      <FontFamilyWeightSelect
        webFonts={webFontsArabicUrdu}
        selectedId={selectedIdStr}
        onSelect={handleSelectArabicUrdu}
        idPrefix="select-arabic-urdu"
        defaultFont={DEFAULT_FONT}
        fontLabel={doI18n(
          "pages:core-settings:select_arabicurduscriptfont",
          i18nRef.current,
        )}
        hideWeights={hideWeights}
        adjSelectedFontClass={adjSelectedFontClass}
        selectStyle={{ lineHeight: adjHeight }}
        weightChildren={
          showArabicUrduFeatures && (
            <Box sx={{ display: "flex", alignItems: "center", pl: "9px" }}>
              <FontFeaturesArabicUrdu {...fontFeaturesArabicUrduProps} />
            </Box>
          )
        }
      >
        {!isArabicUrduDefault && (
          <Tooltip
            title={[
              "Awami Nastaliq",
              !isGraphite && " -- ",
              !isGraphite &&
                doI18n("pages:core-settings:replace_awami", i18nRef.current),
              !isGraphite &&
                isFirefox &&
                doI18n("pages:core-settings:graphite_is_off", i18nRef.current),
            ]
              .filter(Boolean)
              .join(" ")}
            placement="right"
            arrow
          >
            <RestoreIcon
              color="secondary"
              sx={{ cursor: "pointer" }}
              style={{ paddingLeft: "9px", margin: "auto 0" }}
              onClick={handleRestoreArabicUrdu}
            />
          </Tooltip>
        )}
        {isAwami && !isGraphite && (
          <Tooltip
            title={[
              doI18n("pages:core-settings:replace_noto", i18nRef.current),
              !isFirefox &&
                doI18n("pages:core-settings:graphite_support", i18nRef.current),
            ]
              .filter(Boolean)
              .join(" ")}
            placement="right"
          >
            {isGraphite ? (
              <InfoIcon
                color="secondary"
                style={{ paddingLeft: "9px", margin: "auto 0" }}
              />
            ) : (
              <WarningSharpIcon
                style={{
                  color: "yellow",
                  background: "black",
                  margin: "auto 9px",
                }}
              />
            )}
          </Tooltip>
        )}
        {isAwami && !isGraphite && (
          <div
            className={adjSelectedFontClass}
            style={{ margin: "auto 0", fontSize: "100%" }}
          >
            {doI18n("pages:core-settings:best_with", i18nRef.current)}{" "}
            {isFirefox &&
              doI18n("pages:core-settings:graphite_is_off", i18nRef.current)}
          </div>
        )}
      </FontFamilyWeightSelect>
      <Box
        ref={setFeatureOptionsEl}
        sx={{
          maxHeight: optionsMaxHeight || "40vh",
          overflowY: "auto",
          overscrollBehavior: "contain",
          pr: 1,
        }}
      />
    </Stack>
  );
}

BlendedFontArabicUrduSelection.propTypes = {
  /** Is Rendering in Graphite? */
  isGraphite: PropTypes.bool.isRequired,
  /** Is the Browser Firefox? */
  isFirefox: PropTypes.bool.isRequired,
  /** Selected Arabic/Urdu Font Class Substring */
  selectedArabicUrduFontClassSubstr: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.array,
  ]),
  /** Set Selected Arabic/Urdu Font Class Substring */
  setSelectedArabicUrduFontClassSubstr: PropTypes.func.isRequired,
  /** Arabic / Urdu Font Name */
  arabicUrduFontName: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
  /** Font name for the preview (Noto Nastaliq Urdu when Awami is replaced) */
  arabicUrduPreviewFontName: PropTypes.string,
  /** Set Arabic/Urdu Font Name */
  setArabicUrduFontName: PropTypes.func.isRequired,
  /** Available Arabic / Urdu Fonts */
  webFontsArabicUrdu: PropTypes.array.isRequired,
  /** Font Display Name for font-feature-settings heading */
  arabicUrduFontDisplayName: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.array,
  ]).isRequired,
  /** Set Font Display Name for font-feature-settings heading and shortlist */
  setArabicUrduFontDisplayName: PropTypes.func.isRequired,
  /** Font Feature Settings Array (Options)*/
  ffsArr: PropTypes.array.isRequired, // Removing wdsp and punc for now by using awamiFfsLessPuncAndSpacing.
  /** Unicode ranges for RegEx by script type for editable examples */
  unicodeRanges: PropTypes.array.isRequired,
  /** Selected Font Class */
  adjSelectedFontClass: PropTypes.string.isRequired,
  /** Is ArabicUrdu set to Default? */
  isArabicUrduDefault: PropTypes.bool.isRequired,
  /** Is an Awami Nastaliq Font Selected? */
  isAwami: PropTypes.bool.isRequired,
  /** Handle Click Arabic Urdu Reset to Default */
  handleClickArabicUrdu: PropTypes.func.isRequired,
};
