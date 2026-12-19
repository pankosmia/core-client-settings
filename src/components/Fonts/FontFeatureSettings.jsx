import { useMemo } from "react";
import PropTypes from "prop-types";
import {
  FormLabel,
  FormControlLabel,
  RadioGroup,
  Radio,
  Typography,
  Tooltip,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import DOMPurify from "dompurify";
import { isRenderable } from "./helpers/featureHighlight";

export default function FontFeatureSettings(fontFeatureSettingsProps) {
  const {
    fontFamilyName,
    fontSettings, // Initially default settings, then options as selected
    handleChange,
    placementDir,
    radioRightMargin,
    radioLeftMargin,
    labelStyle,
    isGraphite,
    ffsArr, // Possible options for the ffsId from fontFeatureSettings from font-detect-rhl
    minColumnWidth = "32rem", // minimum column width; columns are added as width allows
  } = fontFeatureSettingsProps;

  const labelDivStyle = useMemo(
    () => ({
      fontFamily: "sans-serif",
      fontStyle: "bold",
      borderBottom: "1px solid #000",
      marginBottom: "8px",
    }),
    [],
  );

  const labelMarkStyle = useMemo(
    () => ({
      backgroundColor: "inherit",
      color: "grey",
      padding: "0.11em .21em",
      borderRadius: "2px",
    }),
    [],
  );

  const radioColor = useMemo(
    () => ({
      "& .MuiSvgIcon-root": {
        fontSize: 28,
      },
    }),
    [],
  );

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
        <div key={fontIndex}>
          {font.categories.map((categories, categoriesIndex) => {
            return (
              <div key={categoriesIndex}>
                {font.categories[categoriesIndex].category
                  .filter(renderable)
                  .map((category, categoryIndex) => {
                    return (
                      <div key={categoryIndex}>
                        <Typography
                          variant="h6"
                          component="div"
                          align="center"
                          sx={{ fontWeight: "bold", my: 0 }}
                        >
                          {fontFamilyName}: {category.name}
                        </Typography>
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: `repeat(auto-fill, minmax(min(${minColumnWidth}, 100%), 1fr))`,
                            columnGap: "2rem",
                            rowGap: "0rem",
                            alignItems: "start",
                          }}
                        >
                          {category.sets.map((sets, setsIndex) => {
                            return (
                              <div key={setsIndex}>
                                {category.sets[setsIndex].set
                                  .filter(renderable)
                                  .map((set, setIndex) => {
                                    return (
                                      <div key={setIndex}>
                                        <FormLabel id={set.id}>
                                          <div style={labelDivStyle}>
                                            <mark style={labelMarkStyle}>
                                              <br />
                                              {set.title}
                                            </mark>
                                          </div>
                                        </FormLabel>
                                        <RadioGroup
                                          aria-labelledby={set.id}
                                          defaultValue={set.default}
                                          name={set.name}
                                          value={
                                            fontSettings.find(
                                              (s) => s.name === set.name,
                                            )?.value ?? set.default
                                          }
                                          onChange={handleChange}
                                          sx={radioColor}
                                        >
                                          {set.options.map(
                                            (option, optionIndex) => {
                                              const ffs = `"${set.name}" ${option.value}`;
                                              return (
                                                <div key={optionIndex}>
                                                  <Tooltip
                                                    title={option.tip}
                                                    placement={placementDir}
                                                    slotProps={tooltipPosition}
                                                    arrow={true}
                                                  >
                                                    <FormControlLabel
                                                      sx={{
                                                        marginRight:
                                                          radioRightMargin,
                                                        marginLeft:
                                                          radioLeftMargin,
                                                      }}
                                                      value={option.value}
                                                      style={{
                                                        fontFeatureSettings:
                                                          ffs,
                                                        MozFontFeatureSettings:
                                                          ffs,
                                                        WebkitFontFeatureSettings:
                                                          ffs,
                                                      }}
                                                      control={<Radio />}
                                                      label={
                                                        <Typography
                                                          sx={labelStyle}
                                                        >
                                                          <div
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
                                                </div>
                                              );
                                            },
                                          )}
                                        </RadioGroup>
                                      </div>
                                    );
                                  })}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
              </div>
            );
          })}
        </div>
      )),
    [
      minColumnWidth,
      diffStyle,
      ffsArr,
      fontFamilyName,
      fontSettings,
      handleChange,
      isGraphite,
      labelDivStyle,
      labelMarkStyle,
      labelStyle,
      placementDir,
      radioColor,
      radioLeftMargin,
      radioRightMargin,
      tooltipPosition,
    ],
  );

  return featureSettings;
}

FontFeatureSettings.propTypes = {
  /** Font Family Name */
  fontFamilyName: PropTypes.string.isRequired,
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
  /** Label Style */
  labelStyle: PropTypes.object,
  /** Is Rendering in Graphite? */
  isGraphite: PropTypes.bool.isRequired,
  /** Array of Font Feature Settings Options */
  ffsArr: PropTypes.array.isRequired,
  /** Minimum column width for option sets */
  minColumnWidth: PropTypes.string,
};
