import { useContext, useState } from "react";
import PropTypes from "prop-types";
import { Stack, Tooltip } from "@mui/material";
import RestoreIcon from "@mui/icons-material/Restore";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext as I18nContext } from "pankosmia-rcl";
import { useDetectDir } from "font-detect-rhl";
import FontFamilyWeightSelect from "./FontFamilyWeightSelect";
import HighlightedPreview from "./HighlightedPreview";

export default function BlendedFontGreekSelection(props) {
  const { i18nRef } = useContext(I18nContext);
  const {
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
  } = props;

  // Example text
  const [exampleGreek, setExampleGreek] = useState(
    "Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν, καὶ θεὸς ἦν ὁ λόγος.",
  );

  /** Set SELECTED:
   *    - font class name substrings
   *    - font name
   */
  const handleSelectGreek = (id) => {
    const font = webFontsGreek.filter((f) => f.id === id);
    setSelectedGreekFontClassSubstr(id);
    setGreekFontDisplayName(font.map((f) => f.display_name));
    setGreekFontName(font.map((f) => f.name));
  };

  const unicodeRangeGreek =
    selectedGreekFontClassSubstr === ""
      ? ""
      : unicodeRanges
          .filter((item) => item.name === "Greek")
          .map((script, index) => script.unicode_range);
  const neutralScope = " ";
  const regexGreek = RegExp(
    `[^(${unicodeRangeGreek}||${neutralScope})]`,
    "ugm",
  );

  const handleExampleGreek = (event) => {
    const result = event.target.value.replace(regexGreek, "");
    setExampleGreek(result);
  };

  const greekFontSize = "100%";
  const greekLineHeight = "normal";

  const exampleGreekDir = useDetectDir({
    text: exampleGreek,
    isMarkup: false,
    ratioThreshold: 0.51,
  });

  const showGreekTextArea = selectedGreekFontClassSubstr.length !== 0;

  return (
    <Stack spacing={3}>
      {showGreekTextArea && (
        <HighlightedPreview
          id="exampleGreek"
          value={exampleGreek}
          onChange={handleExampleGreek}
          fontFamily={greekFontName}
          fontSize={greekFontSize}
          lineHeight={greekLineHeight}
          direction={exampleGreekDir}
          defaultHeight="clamp(2.5rem, 3vh, 2.5rem)"
          defaultMinHeight="2.5rem"
        />
      )}
      <FontFamilyWeightSelect
        webFonts={webFontsGreek}
        selectedId={selectedGreekFontClassSubstr}
        onSelect={handleSelectGreek}
        idPrefix="select-greek"
        defaultFont="Cardo"
        fontLabel={doI18n(
          "pages:core-settings:select_greekscriptfont",
          i18nRef.current,
        )}
        adjSelectedFontClass={adjSelectedFontClass}
      >
        {!isGreekDefault && (
          <Tooltip title="Cardo" placement="right" arrow>
            <RestoreIcon
              color="secondary"
              sx={{ cursor: "pointer" }}
              style={{ paddingLeft: "9px", margin: "auto 0" }}
              onClick={handleClickGreek}
            />
          </Tooltip>
        )}
      </FontFamilyWeightSelect>
    </Stack>
  );
}

BlendedFontGreekSelection.propTypes = {
  /** Selected Greek Font Class Substring */
  selectedGreekFontClassSubstr: PropTypes.string,
  /** Set Selected Greek Font Class Substring */
  setSelectedGreekFontClassSubstr: PropTypes.func.isRequired,
  /** Greek Font Name */
  greekFontName: PropTypes.string,
  /** Set Greek Font Name */
  setGreekFontName: PropTypes.func.isRequired,
  /** Greek Font Display Name */
  greekFontDisplayName: PropTypes.array,
  /** Set Greek Font Display Name */
  setGreekFontDisplayName: PropTypes.func.isRequired,
  /** Unicode ranges for RegEx by script type for editable examples */
  unicodeRanges: PropTypes.array.isRequired,
  /** Selected Font Class */
  adjSelectedFontClass: PropTypes.string.isRequired,
  /** Is Greek set to Default? */
  isGreekDefault: PropTypes.bool.isRequired,
  /** Handle Click Greek Reset to Default */
  handleClickGreek: PropTypes.func.isRequired,
};
