import { useCallback, useMemo, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { ThemeProvider, useTheme } from "@mui/material/styles";
import { renderToString } from "react-dom/server";
import { useDetectDir } from "font-detect-rhl";
import { getFeatureDefaults } from "./helpers/featureHighlight";
import RadioLabelText from "./helpers/RadioLabelText";
import FontFeatureSettings from "./FontFeatureSettings";

const RADIO_LAYOUT = {
  rtl: {
    placementDir: "right",
    radioRightMargin: "-11px",
    radioLeftMargin: "16px",
  },
  ltr: {
    placementDir: "left",
    radioRightMargin: "16px",
    radioLeftMargin: "-11px",
  }, // MUI's current defaults
};

export default function FontFeatures(props) {
  const {
    fontSettings, // Selected options (initially saved values)
    onFeatureChange,
    exampleKey, // example text is rebuilt when this changes (font or weight selected)
    fontName,
    fontFamilyName,
    fontSize,
    lineHeight,
    isGraphite,
    ffsArr, // Options
    exampleRegex,
    exampleText,
    cleanExampleLabels = (str) => str,
    setExample, // Example text
    optionsContainer,
  } = props;

  const hasOptions = useMemo(
    () => getFeatureDefaults(ffsArr, isGraphite).length !== 0,
    [ffsArr, isGraphite],
  );

  // Get radio label text
  const labelJsxText = RadioLabelText({ ffsArr, isGraphite });

  // identify text dir, and also use text in the font feature settings container
  // convert jsx return to string, replace quote and apostrophe html special entities, and remove html tags and attributes
  const labelStr = useMemo(
    () =>
      renderToString(labelJsxText)
        .replace(/&quot;/gi, '"')
        .replace(/&#x27;/gi, "'")
        .replace(/(<([^>]+)>)/gi, ""),
    [labelJsxText],
  );
  const labelDir = useDetectDir({
    text: labelStr,
    isMarkup: false,
    ratioThreshold: 0.51,
  });

  useEffect(() => {
    if (hasOptions) {
      setExample(
        `${exampleText} ${cleanExampleLabels(labelStr.replace(exampleRegex, ""))}`,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exampleKey]);

  const handleChange = useCallback(
    (event) => onFeatureChange(event.target.name, +event.target.value),
    [onFeatureChange],
  );

  // Keeps the previous layout if the direction is neither rtl nor ltr
  const [radioLayout, setRadioLayout] = useState(RADIO_LAYOUT.ltr);
  useEffect(() => {
    if (RADIO_LAYOUT[labelDir]) setRadioLayout(RADIO_LAYOUT[labelDir]);
  }, [labelDir]);

  const outerTheme = useTheme();
  const theme = useMemo(
    () => ({
      ...outerTheme,
      typography: { ...outerTheme.typography, fontFamily: `"${fontName}"` },
    }),
    [outerTheme, fontName],
  );

  // This sx is the same as adding to const theme a components:{MuiTypography:{styleOverrides:{root:{"&.MuiTypography-root":{css_goes_here}}}}}
  const labelStyle = useMemo(
    () => ({ lineHeight, fontSize }),
    [fontSize, lineHeight],
  );

  useEffect(() => {
    if (!optionsContainer) return;
    const previousDir = optionsContainer.getAttribute("dir");
    optionsContainer.setAttribute("dir", labelDir);
    return () => {
      if (previousDir === null) optionsContainer.removeAttribute("dir");
      else optionsContainer.setAttribute("dir", previousDir);
    };
  }, [optionsContainer, labelDir]);

  return (
    <ThemeProvider theme={theme}>
      {optionsContainer &&
        createPortal(
          <FontFeatureSettings
            fontFamilyName={fontFamilyName}
            fontSettings={fontSettings}
            handleChange={handleChange}
            {...radioLayout}
            labelStyle={labelStyle}
            isGraphite={isGraphite}
            ffsArr={ffsArr}
          />,
          optionsContainer,
        )}
    </ThemeProvider>
  );
}

const strOrArr = PropTypes.oneOfType([PropTypes.string, PropTypes.array]);

FontFeatures.propTypes = {
  /** Font Settings (initially saved values) */
  fontSettings: PropTypes.array.isRequired,
  /** Feature changed (name, value) */
  onFeatureChange: PropTypes.func.isRequired,
  /** Rebuild the example text when this changes */
  exampleKey: PropTypes.string,
  /** Font Name */
  fontName: strOrArr,
  /** Font Family Name (feature settings heading) */
  fontFamilyName: PropTypes.string.isRequired,
  /** Font Size */
  fontSize: PropTypes.string,
  /** Line Height */
  lineHeight: PropTypes.string,
  /** Is Rendering in Graphite? */
  isGraphite: PropTypes.bool.isRequired,
  /** Font Feature Settings Array (Options) */
  ffsArr: PropTypes.array.isRequired,
  /** Example Regular Expression */
  exampleRegex: PropTypes.instanceOf(RegExp).isRequired,
  /** Example text placed before the option labels */
  exampleText: PropTypes.string.isRequired,
  /** Extra clean-up of the option label text (Base) */
  cleanExampleLabels: PropTypes.func,
  /** Set Example Text */
  setExample: PropTypes.func.isRequired,
  /** DOM element the feature options are portaled into (null until mounted) */
  optionsContainer: PropTypes.instanceOf(
    typeof Element === "undefined" ? Object : Element,
  ),
};
