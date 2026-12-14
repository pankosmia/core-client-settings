import { useContext, useState } from "react";
import PropTypes from "prop-types";
import { Stack, Tooltip } from "@mui/material";
import RestoreIcon from "@mui/icons-material/Restore";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext as I18nContext } from "pankosmia-rcl";
import { useDetectDir } from "font-detect-rhl";
import FontFamilyWeightSelect from "./FontFamilyWeightSelect";
import HighlightedPreview from "./HighlightedPreview";

export default function BlendedFontHebrewSelection(props) {
  const { i18nRef } = useContext(I18nContext);
  const {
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
  } = props;

  // Example text
  const [exampleHebrew, setExampleHebrew] = useState(
    "שֹׁ אֶ֒ וֹ וֺ אׄ אׅ רוּחַ",
  );

  /** Set SELECTED:
   *    - font class name substrings
   *    - font name
   */
  const handleSelectHebrew = (id) => {
    const font = webFontsHebrew.filter((f) => f.id === id);
    setSelectedHebrewFontClassSubstr(id);
    setHebrewFontDisplayName(font.map((f) => f.display_name));
    setHebrewFontName(font.map((f) => f.name));
  };

  const unicodeRangeHebrew =
    selectedHebrewFontClassSubstr === ""
      ? ""
      : unicodeRanges
          .filter((item) => item.name === "Hebrew")
          .map((script, index) => script.unicode_range);
  const neutralScope = " ";
  const regexHebrew = RegExp(
    `[^(${unicodeRangeHebrew}||${neutralScope})]`,
    "ugm",
  );

  const handleExampleHebrew = (event) => {
    const result = event.target.value.replace(regexHebrew, "");
    setExampleHebrew(result);
  };

  const hebrewFontSize = "100%";
  const hebrewLineHeight = "normal";

  const exampleHebrewDir = useDetectDir({
    text: exampleHebrew,
    isMarkup: false,
    ratioThreshold: 0.51,
  });

  const showHebrewTextArea = selectedHebrewFontClassSubstr.length !== 0;

  return (
    <Stack spacing={3}>
      {showHebrewTextArea && (
        <HighlightedPreview
          id="exampleHebrew"
          value={exampleHebrew}
          onChange={handleExampleHebrew}
          fontFamily={hebrewFontName}
          fontSize={hebrewFontSize}
          lineHeight={hebrewLineHeight}
          direction={exampleHebrewDir}
          defaultHeight="clamp(2.75rem, 3.5vh, 2.75rem)"
          defaultMinHeight="2.75rem"
        />
      )}
      <FontFamilyWeightSelect
        webFonts={webFontsHebrew}
        selectedId={selectedHebrewFontClassSubstr}
        onSelect={handleSelectHebrew}
        idPrefix="select-hebrew"
        defaultFont="Ezra SIL"
        fontLabel={doI18n(
          "pages:core-settings:select_hebrewscriptfont",
          i18nRef.current,
        )}
        adjSelectedFontClass={adjSelectedFontClass}
      >
        {!isHebrewDefault && (
          <Tooltip title="Ezra SIL" placement="right" arrow>
            <RestoreIcon
              color="secondary"
              sx={{ cursor: "pointer" }}
              style={{ paddingLeft: "9px", margin: "auto 0" }}
              onClick={handleClickHebrew}
            />
          </Tooltip>
        )}
      </FontFamilyWeightSelect>
    </Stack>
  );
}

BlendedFontHebrewSelection.propTypes = {
  /** Selected Hebrew Font Class Substring */
  selectedHebrewFontClassSubstr: PropTypes.string,
  /** Set Selected Hebrew Font Class Substring */
  setSelectedHebrewFontClassSubstr: PropTypes.func.isRequired,
  /** Hebrew Font Name */
  hebrewFontName: PropTypes.string,
  /** Set Hebrew Font Name */
  setHebrewFontName: PropTypes.func.isRequired,
  /** Hebrew Font Display Name */
  hebrewFontDisplayName: PropTypes.array,
  /** Set Hebrew Font Display Name */
  setHebrewFontDisplayName: PropTypes.func.isRequired,
  /** Available Hebrew Fonts */
  webFontsHebrew: PropTypes.array.isRequired,
  /** Unicode ranges for RegEx by script type for editable examples */
  unicodeRanges: PropTypes.array.isRequired,
  /** Selected Font Class */
  adjSelectedFontClass: PropTypes.string.isRequired,
  /** Is Hebrew set to Default? */
  isHebrewDefault: PropTypes.bool.isRequired,
  /** Handle Click Hebrew Reset to Default */
  handleClickHebrew: PropTypes.func.isRequired,
};
