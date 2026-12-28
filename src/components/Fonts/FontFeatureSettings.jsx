import { useMemo } from "react";
import PropTypes from "prop-types";
import {
  FormLabel,
  FormControlLabel,
  RadioGroup,
  Radio,
  Typography,
  Tooltip,
  Box,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import DOMPurify from "dompurify";
import { isRenderable } from "./helpers/featureHighlight";

export default function FontFeatureSettings(fontFeatureSettingsProps) {
  const {
    fontSettings, // Initially default settings, then options as selected
    handleChange,
    placementDir,
    radioRightMargin,
    radioLeftMargin,
    labelStyle,
    isGraphite,
    radioPy = 0,
    ffsArr, // Possible options for the ffsId from fontFeatureSettings from font-detect-rhl
    minColumnWidth = "32rem", // minimum column width; columns are added as width allows
  } = fontFeatureSettingsProps;

  const tooltipPosition = useMemo(
    () => ({
      modifiers: [
        {
          name: "offset",
          options: {
            offset: [0, -12],
          },
        },
      ],
    }),
    [],
  );

  const theme = useTheme();
  const diffStyle = `color: ${theme.palette.info.main};`;
  const renderable = isRenderable(isGraphite);

  // The ffsArr is received as needed, already filtered.
  const featureSettings = useMemo(
    () =>
      ffsArr.map((font, fontIndex) => (
        <Box key={fontIndex}>
          {font.categories.map((categories, categoriesIndex) => {
            return (
              <Box key={categoriesIndex}>
                {font.categories[categoriesIndex].category
                  .filter(renderable)
                  .map((category, categoryIndex) => {
                    return (
                      <Box key={categoryIndex}>
                        <Typography
                          variant="h6"
                          component="div"
                          sx={{ fontWeight: "bold", my: 0, mt: 2 }}
                        >
                          {category.name}
                        </Typography>
                        <Box
                          sx={{
                            display: "grid",
                            gridTemplateColumns: `repeat(auto-fill, minmax(min(${minColumnWidth}, 100%), 1fr))`,
                            columnGap: 2,
                            rowGap: 0,
                            alignItems: "start",
                          }}
                        >
                          {category.sets.map((sets, setsIndex) => {
                            return (
                              <Box key={setsIndex}>
                                {category.sets[setsIndex].set
                                  .filter(renderable)
                                  .map((set, setIndex) => {
                                    return (
                                      <Box key={setIndex}>
                                        <FormLabel
                                          id={set.id}
                                          sx={{
                                            display: "block",
                                            mt: 2,
                                            mb: 1,
                                            fontWeight: "bold",
                                          }}
                                        >
                                          {set.title}
                                        </FormLabel>
                                        <RadioGroup
                                          aria-labelledby={set.id}
                                          name={set.name}
                                          value={
                                            fontSettings.find(
                                              (s) => s.name === set.name,
                                            )?.value ?? set.default
                                          }
                                          onChange={handleChange}
                                        >
                                          {set.options.map(
                                            (option, optionIndex) => {
                                              const ffs = `"${set.name}" ${option.value}`;
                                              return (
                                                <Box key={optionIndex}>
                                                  <Tooltip
                                                    title={option.tip}
                                                    placement={placementDir}
                                                    slotProps={tooltipPosition}
                                                    arrow={true}
                                                  >
                                                    <FormControlLabel
                                                      sx={{
                                                        mr: radioRightMargin,
                                                        ml: radioLeftMargin,
                                                        py: radioPy,
                                                        fontFeatureSettings:
                                                          ffs,
                                                        MozFontFeatureSettings:
                                                          ffs,
                                                        WebkitFontFeatureSettings:
                                                          ffs,
                                                      }}
                                                      value={option.value}
                                                      control={
                                                        <Radio
                                                          size="small"
                                                          sx={{
                                                            py: 0.5,
                                                            "& .MuiSvgIcon-root":
                                                              { fontSize: 18 },
                                                          }}
                                                        />
                                                      }
                                                      label={
                                                        <Typography
                                                          component="div"
                                                          sx={labelStyle}
                                                        >
                                                          <Box
                                                            dangerouslySetInnerHTML={{
                                                              __html:
                                                                DOMPurify.sanitize(
                                                                  set.label.replaceAll(
                                                                    "{diffStyle}",
                                                                    () =>
                                                                      diffStyle,
                                                                  ),
                                                                ),
                                                            }}
                                                          />
                                                        </Typography>
                                                      }
                                                    />
                                                  </Tooltip>
                                                </Box>
                                              );
                                            },
                                          )}
                                        </RadioGroup>
                                      </Box>
                                    );
                                  })}
                              </Box>
                            );
                          })}
                        </Box>
                      </Box>
                    );
                  })}
              </Box>
            );
          })}
        </Box>
      )),
    [
      minColumnWidth,
      diffStyle,
      ffsArr,
      fontSettings,
      handleChange,
      isGraphite,
      labelStyle,
      placementDir,
      radioLeftMargin,
      radioRightMargin,
      radioPy,
      tooltipPosition,
    ],
  );

  return featureSettings;
}

FontFeatureSettings.propTypes = {
  /** Font Settings Array of Objects */
  fontSettings: PropTypes.array.isRequired,
  /** Handle Change Function */
  handleChange: PropTypes.func.isRequired,
  /** Placement Direction */
  placementDir: PropTypes.string,
  /** Radio Right Margin */
  radioRightMargin: PropTypes.string,
  /** Radio Left Margin */
  radioLeftMargin: PropTypes.string,
  /** Radio Top/Bottom sx Margin */
  radioPy: PropTypes.number,
  /** Label Style */
  labelStyle: PropTypes.object,
  /** Is Rendering in Graphite? */
  isGraphite: PropTypes.bool.isRequired,
  /** Array of Font Feature Settings Options */
  ffsArr: PropTypes.array.isRequired,
  /** Minimum column width for option sets */
  minColumnWidth: PropTypes.string,
};
