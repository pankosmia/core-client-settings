import { useState, useCallback, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { ThemeProvider, useTheme } from "@mui/material/styles";
import { renderToString } from "react-dom/server";
import { useDetectDir } from "font-detect-rhl";
import awamiFfsLessPuncAndSpacing from "../data/awamiFfsLessPuncAndSpacing.json";
import FontFeatureDefaults from "../helpers/FontFeatureDefaults";
import RadioLabelText from "../helpers/RadioLabelText";
import FontFeatureSettings from "../helpers/FontFeatureSettings";

export default function FontFeaturesArabicUrdu(fontFeaturesArabicUrduProps) {
  const {
    arabicUrduFontSettings, // Selected options (initially default)
    setArabicUrduFontSettings,
    ffsId,
    fontName,
    fontDisplayName,
    fontSize,
    lineHeight,
    isGraphite,
    // ffsArr, // Options
    exampleRegex,
    setExampleArabicUrdu, // Example text
    optionsContainer,
  } = fontFeaturesArabicUrduProps;

  const [open, setOpen] = useState(false);

  const handleClick = () => {
    setOpen((prev) => !prev);
  };

  const handleClickAway = () => {
    setOpen(false);
  };

  const [maxWindowHeight, setMaxWindowHeight] = useState(
    window.innerHeight - 75,
  );
  const [maxWindowWidth, setMaxWindowWidth] = useState(window.innerWidth - 175);
  const handleWindowResize = useCallback((event) => {
    setMaxWindowHeight(window.innerHeight - 75);
    setMaxWindowWidth(window.innerWidth - 175);
    // setLeftPosition(window.innerWidth > 1103 ? -781 : -100);
  }, []);

  useEffect(() => {
    window.addEventListener("resize", handleWindowResize);
    return () => {
      window.removeEventListener("resize", handleWindowResize);
    };
  }, [handleWindowResize]);

  const fontSettingsArrProps = {
    ffsArr: awamiFfsLessPuncAndSpacing, // Removing wdsp and punc for now by using awamiFfsLessPuncAndSpacing.
    isGraphite,
  };

  const fontSettingsArr = FontFeatureDefaults(fontSettingsArrProps);

  useEffect(() => {
    if (fontSettingsArr.length !== 0) {
      setArabicUrduFontSettings(fontSettingsArr);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ffsId]);

  // Get radio label text
  const labelJsxText = RadioLabelText(fontSettingsArrProps);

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
    if (fontSettingsArr.length !== 0) {
      // eslint-disable-next-line no-control-regex
      const exampleStr =
        "في البدء كان الكلمة والكلمة كان عند الله وكان الكلمة الله. " +
        labelStr.replace(exampleRegex, "");
      setExampleArabicUrdu(exampleStr);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ffsId]);

  const handleChange = useMemo(
    () => (event) => {
      const newState = arabicUrduFontSettings.map((obj) => {
        if (obj.name === event.target.name) {
          return { ...obj, value: +event.target.value };
        }
        // otherwise return the object as is
        return obj;
      });
      setArabicUrduFontSettings(newState);
    },
    [arabicUrduFontSettings, setArabicUrduFontSettings],
  );
  const [placementDir, setPlacementDir] = useState("left");
  const [radioRightMargin, setRadioRightMargin] = useState("16px");
  const [radioLeftMargin, setRadioLeftMargin] = useState("-11px");

  useEffect(() => {
    if (labelDir === "rtl") {
      setPlacementDir("right");
      setRadioRightMargin("-11px");
      setRadioLeftMargin("16px");
    } else if (labelDir === "ltr") {
      setPlacementDir("left");
      setRadioRightMargin("16px"); // MUI's current default
      setRadioLeftMargin("-11px"); // MUI's current default
    }
  }, [labelDir]);

  const outerTheme = useTheme();

  const theme = useMemo(
    () => ({
      ...outerTheme,
      typography: {
        ...outerTheme.typography,
        fontFamily: `"${fontName}"`,
      },
      box: {
        ...outerTheme.box,
        dir: labelDir,
        textAlign: placementDir,
      },
    }),
    [outerTheme, labelDir, placementDir, fontName],
  );

  // This sx is the same as adding to const theme a components:{MuiTypography:{styleOverrides:{root:{"&.MuiTypography-root":{css_goes_here}}}}}
  const labelStyle = useMemo(
    () => ({
      lineHeight: lineHeight,
      fontSize: fontSize,
    }),
    [fontSize, lineHeight],
  );

  useEffect(() => {
    if (!optionsContainer) return;

    const previousDir = optionsContainer.getAttribute("dir");
    optionsContainer.setAttribute("dir", labelDir);

    return () => {
      if (previousDir === null) {
        optionsContainer.removeAttribute("dir");
      } else {
        optionsContainer.setAttribute("dir", previousDir);
      }
    };
  }, [optionsContainer, labelDir]);

  const fontFeatureSettingsProps = {
    fontDisplayName,
    fontSettings: arabicUrduFontSettings,
    handleChange,
    placementDir,
    radioRightMargin,
    radioLeftMargin,
    labelStyle,
    isGraphite,
    ffsArr: awamiFfsLessPuncAndSpacing, // Current unicode ranges always result in 'punc 2' (Latin); Removing that option for now.
  };

  return (
    <>
      <ThemeProvider theme={theme}>
        {optionsContainer &&
          createPortal(
            <FontFeatureSettings {...fontFeatureSettingsProps} />,
            optionsContainer,
          )}
      </ThemeProvider>
    </>
  );
}

FontFeaturesArabicUrdu.propTypes = {
  /** ArabicUrdu Font Settings (initially default) */
  arabicUrduFontSettings: PropTypes.array,
  /** Set ArabicUrdu Font Settings */
  setArabicUrduFontSettings: PropTypes.func.isRequired,
  /** Font Feature Settings ID  */
  ffsId: PropTypes.string,
  /** Font Name */
  fontName: PropTypes.string,
  /** Font Display Name */
  fontDisplayName: PropTypes.string.isRequired,
  /** Font Size */
  fontSize: PropTypes.string,
  /** Line Height */
  lineHeight: PropTypes.string,
  /** Is Rendering in Graphite? */
  isGraphite: PropTypes.bool.isRequired,
  /** Font Feature Settings Array (Options)*/
  // ffsArr: PropTypes.array.isRequired, : // Removing wdsp and punc for now by using awamiFfsLessPuncAndSpacing.
  /** Example Regular Expression */
  exampleRegex: PropTypes.func.isRequired,
  /** Set Example ArabicUrdu Text */
  setExampleArabicUrdu: PropTypes.func.isRequired,
  /** DOM element the feature options are portaled into (null until mounted) */
  optionsContainer: PropTypes.instanceOf(
    typeof Element === "undefined" ? Object : Element,
  ),
};
