import { useContext, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Box, Button, Stack } from "@mui/material";
import RestoreIcon from "@mui/icons-material/Restore";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext as I18nContext } from "pankosmia-rcl";
import { useDetectDir } from "font-detect-rhl";
import { getAffectedStrings } from "./helpers/featureHighlight";
import useRemainingHeight from "./helpers/useRemainingHeight";
import useFontFeatures from "./helpers/useFontFeatures";
import { getDefaultFont } from "./helpers/scriptFonts";
import FontFamilyWeightSelect from "./FontFamilyWeightSelect";
import HighlightedPreview from "./HighlightedPreview";
import FontFeatures from "./FontFeatures";
import ConfirmResetDialog from "./ConfirmResetDialog";

const NEUTRAL_SCOPE = " ";
const MATCH_NOTHING = /[^\s\S]/gu; // "a character that is neither whitespace nor non-whitespace": no such character exists

export default function FontScriptSelection(props) {
  const { i18nRef } = useContext(I18nContext);
  const {
    script,
    fonts,
    selectedId,
    fontName,
    onUpdate,
    isGraphite,
    ffsArr,
    savedFeatures,
    adjSelectedFontClass,
    excludedRanges = "",
    previewFontFamily,
    defaultFontLabel,
    hideWeights = false,
    selectStyle,
    extraChildren,
    fontSize = "100%",
    lineHeight = "normal",
  } = props;

  const { features } = script;
  const hasFeatures = Boolean(features);
  const selectedIdStr = String(selectedId ?? "");
  const defaultFont = getDefaultFont(fonts);

  // Example text
  const [example, setExample] = useState(script.previewText);
  const [isResetFeaturesOpen, setIsResetFeaturesOpen] = useState(false);

  // The scroll area starts under the preview; feature options are portaled into featureOptionsEl inside it
  const [scrollEl, setScrollEl] = useState(null);
  const [featureOptionsEl, setFeatureOptionsEl] = useState(null);
  const [scrollMaxHeight, recomputeScrollHeight] = useRemainingHeight(
    scrollEl,
    {
      bottomGap: 24,
      min: 160,
    },
  );

  const ff = useFontFeatures({
    enabled: hasFeatures,
    fonts,
    selectedIdStr,
    ffsArr,
    suppressedFeatures: features?.suppressedFeatures,
    isGraphite,
    savedFeatures,
  });

  /** Font or weight selected (both dropdowns call this with an id) */
  const handleSelect = (id) => {
    const font = fonts.filter((f) => f.id === id);
    onUpdate({
      substr: id,
      displayName: font.map((f) => f.display_name),
      name: font.map((f) => f.name),
    });
  };

  /** Base removes scripts that have their own font; other scripts keep only their own range */
  const ownRange = selectedIdStr === "" ? "" : script.unicodeRange;
  const exampleRegex = script.isBase
    ? excludedRanges
      ? RegExp(`[${excludedRanges}]`, "ugm")
      : null
    : RegExp(`[^(${ownRange}||${NEUTRAL_SCOPE})]`, "ugm");

  const handleExample = (event) => {
    const value = event.target.value;
    setExample(exampleRegex ? value.replace(exampleRegex, "") : value);
  };

  const highlightRange = script.isBase ? script.highlightRange : ownRange;
  const highlightStrings = useMemo(
    () =>
      getAffectedStrings(
        ff.featureFfsArr,
        isGraphite,
        ff.activeFeature,
        highlightRange,
      ),
    [ff.featureFfsArr, isGraphite, ff.activeFeature, highlightRange],
  );

  const exampleDir = useDetectDir({
    text: example,
    isMarkup: false,
    ratioThreshold: 0.51,
  });

  const showTextArea = script.isBase || selectedIdStr.length !== 0;
  const showFeatures = hasFeatures && ff.featureFfsArr.length > 0;

  return (
    <Stack spacing={0}>
      {showTextArea && (
        <HighlightedPreview
          id={script.previewId}
          value={example}
          onChange={handleExample}
          fontFamily={previewFontFamily ?? fontName}
          fontSize={fontSize}
          lineHeight={lineHeight}
          direction={exampleDir}
          {...(hasFeatures && {
            fontFeatureSettings: ff.ffsCss,
            highlightStrings,
            onResize: recomputeScrollHeight,
            highlightPadY: script.highlightPadY,
            highlightLineHeight: script.highlightLineHeight,
          })}
          defaultHeight={script.previewHeight}
          defaultMinHeight={script.previewMinHeight}
        />
      )}
      <Box
        ref={setScrollEl}
        sx={
          hasFeatures
            ? {
                maxHeight: scrollMaxHeight ?? "40vh",
                overflowY: "auto",
                overscrollBehavior: "contain", // scrolling past the end doesn't scroll the page
                pt: 1.5, // space for the outlined labels that float above the field
                pr: 1,
              }
            : undefined
        }
      >
        <FontFamilyWeightSelect
          webFonts={fonts}
          selectedId={selectedIdStr}
          onSelect={handleSelect}
          idPrefix={script.idPrefix}
          defaultFont={defaultFontLabel ?? defaultFont.family}
          fontLabel={doI18n(script.tabLabel, i18nRef.current)}
          hideWeights={hideWeights}
          adjSelectedFontClass={adjSelectedFontClass}
          selectStyle={selectStyle}
          weightChildren={
            showFeatures && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  ...features.boxSx,
                }}
              >
                <FontFeatures
                  fontSettings={ff.fontSettings} // [] then saved values then selected
                  radioPy={script.radioPy}
                  onFeatureChange={ff.onFeatureChange}
                  exampleKey={selectedIdStr}
                  fontName={fontName}
                  fontSize={fontSize}
                  lineHeight={lineHeight}
                  isGraphite={isGraphite}
                  ffsArr={ff.options} // Options
                  exampleRegex={exampleRegex || MATCH_NOTHING}
                  exampleText={script.previewText}
                  cleanExampleLabels={features.cleanExampleLabels}
                  setExample={setExample}
                  optionsContainer={featureOptionsEl}
                />
              </Box>
            )
          }
        >
          {extraChildren}
        </FontFamilyWeightSelect>
        {showFeatures && (
          <Box>
            <Button
              variant="outlined"
              size="small"
              startIcon={<RestoreIcon />}
              onClick={() => setIsResetFeaturesOpen(true)}
              disabled={ff.isFamilyDefault}
              sx={{ mt: 2, mb: 1, textTransform: "none" }}
            >
              {doI18n(
                "pages:core-settings:reset_font_feature_settings",
                i18nRef.current,
              ).replace("{fontFamily}", ff.familyName)}
            </Button>
            <ConfirmResetDialog
              isOpen={isResetFeaturesOpen}
              onClose={() => setIsResetFeaturesOpen(false)}
              onConfirm={ff.resetFamily}
              titleKey="reset_font_settings_title"
              descriptionKey="reset_font_settings_description"
              resetKey="reset_font_settings_reset"
              fontFamily={ff.familyName}
            />
          </Box>
        )}
        {hasFeatures && (
          <Box ref={setFeatureOptionsEl} sx={{ paddingInlineStart: "11px" }} />
        )}
      </Box>
    </Stack>
  );
}

const strOrArr = PropTypes.oneOfType([PropTypes.string, PropTypes.array]);

FontScriptSelection.propTypes = {
  /** Script config from SCRIPTS */
  script: PropTypes.object.isRequired,
  /** Available fonts for this script */
  fonts: PropTypes.array.isRequired,
  /** Selected Font Class Substring */
  selectedId: strOrArr,
  /** Font Name */
  fontName: strOrArr,
  /** Update this script's state in the parent */
  onUpdate: PropTypes.func.isRequired,
  /** Is Rendering in Graphite? */
  isGraphite: PropTypes.bool.isRequired,
  /** All available font-feature-settings */
  ffsArr: PropTypes.array.isRequired,
  /** Saved feature values ({ read, write }) */
  savedFeatures: PropTypes.shape({
    read: PropTypes.func,
    write: PropTypes.func,
  }).isRequired,
  /** Selected Font Class */
  adjSelectedFontClass: PropTypes.string.isRequired,
  /** Is this script set to Default? */
  excludedRanges: PropTypes.string,
  /** Preview font-family override */
  previewFontFamily: PropTypes.string,
  /** "Default is" font label override */
  defaultFontLabel: PropTypes.string,
  /** Hide the Weight dropdown */
  hideWeights: PropTypes.bool,
  /** Style for the font dropdown */
  selectStyle: PropTypes.object,
  /** Extra items beside the font dropdown */
  extraChildren: PropTypes.node,
  /** Font Size */
  fontSize: PropTypes.string,
  /** Line Height */
  lineHeight: PropTypes.string,
};
