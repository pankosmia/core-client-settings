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
} from "../helpers/featureHighlight";
import FontFamilyWeightSelect from "./FontFamilyWeightSelect";
import HighlightedPreview from "./HighlightedPreview";
import FontFeaturesMyanmar from "./FontFeaturesMyanmar";
import useRemainingHeight from "../helpers/useRemainingHeight";

export default function BlendedFontMyanmarSelection(props) {
  const { i18nRef } = useContext(I18nContext);
  const {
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
  } = props;

  // Available font font-feature-setting (Ffs) by selection
  const [myanmarFfsArr, setMyanmarFfsArr] = useState([]);

  // Default settings (ideally the user's last settings, eventually, maybe...)
  const [myanmarFontSettings, setMyanmarFontSettings] = useState([]);

  // Font-feature-settings CSS (string for application in css)
  const [myanmarFfsCss, setMyanmarFfsCss] = useState("");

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
  const [exampleMyanmar, setExampleMyanmar] = useState(
    "အစဦး၌ နှုတ်ကပတ်တော်ရှိ၏။ နှုတ်ကပတ်တော်သည် ဘုရားသခင်နှင့်အတူရှိ၏။ နှုတ်ကပတ်တော် သည်လည်း ဘုရားသခင်ဖြစ်တော်မူ၏။",
  );

  /** INITIAL options array */
  useEffect(() => {
    setMyanmarFfsArr(ffsArr.filter((item) => myanmarFfsId.includes(item.name)));
  }, [ffsArr, myanmarFfsId]);

  // Skips one run of the "which feature changed?" effect after a font change
  const skipFeatureDiffRef = useRef(false);

  /** Put feature state back to the defaults for the font with this id */
  const resetFeatureState = (id) => {
    const settingId = webFontsMyanmar
      .filter((f) => f.id === id)
      .map((f) => f.settings_id);
    const fontFfsArr = ffsArr.filter((item) => settingId.includes(item.name));
    skipFeatureDiffRef.current = true;
    setMyanmarFfsArr(fontFfsArr);
    setMyanmarFontSettings(getFeatureDefaults(fontFfsArr, isGraphite));
    setMyanmarFfsCss("");
    setActiveFeature("");
  };

  /** Font or weight selected (both dropdowns call this with an id) */
  const handleSelectMyanmar = (id) => {
    const font = webFontsMyanmar.filter((f) => f.id === id);
    setSelectedMyanmarFontClassSubstr(id);
    setMyanmarFfsId(font.map((f) => f.settings_id));
    setMyanmarFontDisplayName(font.map((f) => f.display_name));
    setMyanmarFontName(font.map((f) => f.name));
    resetFeatureState(id);
  };

  const ffsMyanmarFontName = myanmarFontName
    .toString()
    .replace("Pankosmia-", "")
    .replace(/ /g, "_");

  /** Build CSS string and post changed features */
  useEffect(() => {
    if (myanmarFontSettings.length === 0) return;
    const jsx = myanmarFontSettings.map((obj, index) => (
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
    if (myanmarFfsCss !== "") {
      const prevArr = myanmarFfsCss.split(",");
      for (let i = 0; i < prevArr.length; i++) {
        if (nextArr[i] !== prevArr[i]) {
          const ffsStr = renderToString(nextArr[i])
            .replace(" &quot;", "")
            .replace("&quot; ", "/");
          postEmpty(
            `/api/settings/typography-feature/${ffsMyanmarFontName}/${ffsStr}`,
          ).then();
        }
      }
    }
    setMyanmarFfsCss(next);
  }, [ffsMyanmarFontName, myanmarFfsCss, myanmarFontSettings]);

  /** Find the feature that was just changed */
  const prevSettings = UsePrevious(myanmarFontSettings);
  useEffect(() => {
    if (skipFeatureDiffRef.current) {
      skipFeatureDiffRef.current = false;
      return;
    }
    if (!myanmarFontSettings.length) return;
    const baseline =
      prevSettings && prevSettings.length
        ? prevSettings
        : getFeatureDefaults(myanmarFfsArr, isGraphite);
    const changed = myanmarFontSettings.find((s, i) => {
      const before = baseline[i];
      return (
        before &&
        before.name === s.name &&
        String(before.value) !== String(s.value)
      );
    });
    if (changed) setActiveFeature(changed.name);
  }, [myanmarFontSettings, prevSettings, myanmarFfsArr, isGraphite]);

  const unicodeRangeMyanmar =
    selectedMyanmarFontClassSubstr === ""
      ? ""
      : unicodeRanges
          .filter((i) => i.name === "Myanmar")
          .map((s) => s.unicode_range);
  const regexMyanmar = RegExp(`[^(${unicodeRangeMyanmar}|| )]`, "ugm");
  const handleExampleMyanmar = (event) =>
    setExampleMyanmar(event.target.value.replace(regexMyanmar, ""));

  const myanmarFontSize = "100%";
  const myanmarLineHeight = "normal";

  const highlightStrings = useMemo(
    () =>
      getAffectedStrings(
        myanmarFfsArr,
        isGraphite,
        activeFeature,
        unicodeRangeMyanmar.toString(),
      ),
    [myanmarFfsArr, isGraphite, activeFeature, unicodeRangeMyanmar],
  );

  const fontFeaturesMyanmarProps = {
    myanmarFontSettings, // [] then default then selected
    setMyanmarFontSettings,
    ffsId: myanmarFfsId,
    fontName: myanmarFontName,
    fontDisplayName: myanmarFontDisplayName,
    fontSize: myanmarFontSize,
    lineHeight: myanmarLineHeight,
    isGraphite,
    ffsArr: myanmarFfsArr, // Options
    exampleRegex: regexMyanmar,
    setExampleMyanmar,
    optionsContainer: featureOptionsEl,
  };

  const exampleMyanmarDir = useDetectDir({
    text: exampleMyanmar,
    isMarkup: false,
    ratioThreshold: 0.51,
  });
  const showMyanmarFeatures = myanmarFfsArr.length > 0;
  const showMyanmarTextArea = selectedMyanmarFontClassSubstr.length !== 0;

  return (
    <Stack spacing={3}>
      <FontFamilyWeightSelect
        webFonts={webFontsMyanmar}
        selectedId={selectedMyanmarFontClassSubstr}
        onSelect={handleSelectMyanmar}
        idPrefix="select-myanmar"
        fontLabel={doI18n(
          "pages:core-settings:select_myanmarscriptfont",
          i18nRef.current,
        )}
        adjSelectedFontClass={adjSelectedFontClass}
        weightChildren={
          showMyanmarFeatures && (
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <FontFeaturesMyanmar {...fontFeaturesMyanmarProps} />
            </Box>
          )
        }
      >
        {!isMyanmarDefault && (
          <Tooltip title="Padauk" placement="right" arrow>
            <RestoreIcon
              color="secondary"
              sx={{ cursor: "pointer" }}
              style={{ paddingLeft: "9px", margin: "auto 0" }}
              onClick={() => {
                handleClickMyanmar();
                resetFeatureState("Pankosmia-Padauk");
              }}
            />
          </Tooltip>
        )}
      </FontFamilyWeightSelect>
      {showMyanmarTextArea && (
        <HighlightedPreview
          id="exampleMyanmar"
          value={exampleMyanmar}
          onChange={handleExampleMyanmar}
          fontFamily={myanmarFontName}
          fontSize={myanmarFontSize}
          lineHeight={myanmarLineHeight}
          direction={exampleMyanmarDir}
          fontFeatureSettings={myanmarFfsCss}
          highlightStrings={highlightStrings}
          onResize={recomputeOptionsHeight}
          defaultHeight="clamp(5rem, 7.5vh, 5rem)"
          defaultMinHeight="5rem"
        />
      )}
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

BlendedFontMyanmarSelection.propTypes = {
  /** Is Rendering in Graphite? */
  isGraphite: PropTypes.bool.isRequired,
  /** Selected Myanmar Font Class Substring */
  selectedMyanmarFontClassSubstr: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.array,
  ]),
  /** Set Selected Myanmar Font Class Substring */
  setSelectedMyanmarFontClassSubstr: PropTypes.func.isRequired,
  /** Myanmar Font Name */
  myanmarFontName: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
  /** Set Myanmar Font Name */
  setMyanmarFontName: PropTypes.func.isRequired,
  /** Available Myanmar Fonts */
  webFontsMyanmar: PropTypes.array.isRequired,
  /** Font-feature-settings (Ffs) id for settings lookup */
  myanmarFfsId: PropTypes.oneOfType([PropTypes.string, PropTypes.array])
    .isRequired,
  /** Set Font-feature-settings (Ffs) id for settings lookup */
  setMyanmarFfsId: PropTypes.func.isRequired,
  /** Font Display Name for font-feature-settings heading */
  myanmarFontDisplayName: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.array,
  ]).isRequired,
  /** Set Font Display Name for font-feature-settings heading and shortlist */
  setMyanmarFontDisplayName: PropTypes.func.isRequired,
  /** Font Feature Settings Array (Options)*/
  ffsArr: PropTypes.array.isRequired, // Current unicode ranges always result in 'punc 2' (Latin); Removing that option for now (awamiFfsLessPunc)
  /** Unicode ranges for RegEx by script type for editable examples */
  unicodeRanges: PropTypes.array.isRequired,
  /** Selected Font Class */
  adjSelectedFontClass: PropTypes.string.isRequired,
  /** Is Myanmar set to Default? */
  isMyanmarDefault: PropTypes.bool.isRequired,
  /** Handle Click Myanmar Reset to Default */
  handleClickMyanmar: PropTypes.func.isRequired,
};
