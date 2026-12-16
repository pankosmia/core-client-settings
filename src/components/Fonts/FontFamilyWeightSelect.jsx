import { useContext } from "react";
import PropTypes from "prop-types";
import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Box,
  FormHelperText,
} from "@mui/material";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext as I18nContext } from "pankosmia-rcl";
import FontMenuItem from "./FontMenuItem";
import { sortByWeight } from "./helpers/fontFamilies";

export default function FontFamilyWeightSelect(props) {
  const { i18nRef } = useContext(I18nContext);
  const {
    webFonts,
    selectedId,
    onSelect,
    idPrefix,
    fontLabel,
    weightLabel,
    regularLabel,
    hideWeights = false,
    adjSelectedFontClass,
    selectStyle,
    children, // beside the font dropdown (e.g. restore icon)
    weightChildren, // beside the Weight dropdown (e.g. "+" features); falls back to the font row
    defaultFont,
  } = props;

  const weightText =
    weightLabel || doI18n("pages:core-settings:font_weight", i18nRef.current);
  const regularText =
    regularLabel ||
    doI18n("pages:core-settings:font_weight_regular", i18nRef.current);

  const sel = String(selectedId ?? "");
  const selectedFont = webFonts.find((f) => f.id === sel);
  const selectedFamily = selectedFont ? selectedFont.family : "";

  const families = webFonts.filter((f) => f.weight === "Regular");
  const weights = webFonts
    .filter((f) => f.family === selectedFamily)
    .sort(sortByWeight);
  const showWeights = !hideWeights && weights.length > 1;

  const handleFamily = (event) => {
    const regular = families.find((f) => f.family === event.target.value);
    if (regular) onSelect(regular.id);
  };

  const formStyle = { width: "100%", maxWidth: 400 };

  const defaultEntry = webFonts.find(
    (f) => f.family === defaultFont && f.weight === "Regular",
  );
  const defaultFontName = defaultEntry?.display_name ?? defaultFont;

  const DEFAULT_FONT = doI18n(
    "pages:core-settings:default_is",
    i18nRef.current,
  ).replace("{{font}}", defaultFontName);

  return (
    <Stack className={adjSelectedFontClass} style={{ fontSize: "100%" }}>
      <Stack
        direction="row"
        useFlexGap
        spacing={2}
        sx={{ flexWrap: "wrap", alignItems: "center" }}
      >
        <Box sx={{ display: "flex", alignItems: "center", maxWidth: "100%" }}>
          <FormControl style={formStyle} size="small">
            <InputLabel shrink id={`${idPrefix}-font-label`}>
              {fontLabel}
            </InputLabel>
            <Select
              variant="outlined"
              labelId={`${idPrefix}-font-label`}
              displayEmpty
              value={selectedFont ? selectedFamily : ""}
              label={fontLabel}
              onChange={handleFamily}
              style={selectStyle}
            >
              {families.map((font) => (
                <MenuItem key={font.family} value={font.family} dense>
                  <FontMenuItem
                    font={font}
                    adjSelectedFontClass={adjSelectedFontClass}
                  />
                </MenuItem>
              ))}
            </Select>
            <FormHelperText id={`default-font`}>{DEFAULT_FONT}</FormHelperText>
          </FormControl>
          {children}
          {!showWeights && weightChildren}
        </Box>

        {showWeights && (
          <Box sx={{ display: "flex", alignItems: "center", maxWidth: "100%" }}>
            <FormControl style={formStyle} size="small">
              <InputLabel shrink id={`${idPrefix}-weight-label`}>
                {weightText}
              </InputLabel>
              <Select
                variant="outlined"
                labelId={`${idPrefix}-weight-label`}
                value={sel}
                label={weightText}
                onChange={(e) => onSelect(e.target.value)}
              >
                {weights.map((font) => (
                  <MenuItem key={font.id} value={font.id} dense>
                    <FontMenuItem
                      font={{
                        ...font,
                        display_name:
                          font.weight === "Regular" ? regularText : font.weight,
                      }}
                      adjSelectedFontClass={adjSelectedFontClass}
                    />
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText id={`default-font`}>
                {doI18n(
                  "pages:core-settings:default_is_regular",
                  i18nRef.current,
                )}
              </FormHelperText>
            </FormControl>
            {weightChildren}
          </Box>
        )}
      </Stack>
    </Stack>
  );
}

FontFamilyWeightSelect.propTypes = {
  webFonts: PropTypes.array.isRequired,
  selectedId: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
  onSelect: PropTypes.func.isRequired,
  idPrefix: PropTypes.string.isRequired,
  fontLabel: PropTypes.string.isRequired,
  weightLabel: PropTypes.string,
  regularLabel: PropTypes.string,
  hideWeights: PropTypes.bool,
  adjSelectedFontClass: PropTypes.string,
  selectStyle: PropTypes.object,
  children: PropTypes.node,
  weightChildren: PropTypes.node,
  /** Default font family (shown as "Default is ...") */
  defaultFont: PropTypes.string,
};
