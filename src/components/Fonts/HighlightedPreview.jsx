import { useEffect, useMemo, useRef, useContext } from "react";
import PropTypes from "prop-types";
import { Box } from "@mui/material";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext as I18nContext } from "pankosmia-rcl";
import { splitByHighlights } from "./helpers/featureHighlight";

const NOTCH_OFFSET = 6; // half the label's line height, so the border runs through the label

export default function HighlightedPreview(props) {
  const { i18nRef } = useContext(I18nContext);
  const {
    id,
    value,
    onChange,
    fontFamily,
    fontSize,
    lineHeight,
    direction,
    fontFeatureSettings,
    highlightStrings = [],
    defaultHeight = "clamp(3.5rem, 6vh, 8rem)",
    defaultMinHeight = "2.5rem",
    highlightPadY = 0,
    highlightLineHeight = "normal",
    onResize,
  } = props;
  const label = doI18n("pages:core-settings:preview", i18nRef.current);
  const taRef = useRef(null);
  const backRef = useRef(null);
  const outlineRef = useRef(null);

  const segments = useMemo(
    () => splitByHighlights(value, highlightStrings),
    [value, highlightStrings],
  );

  const syncScroll = () => {
    if (backRef.current && taRef.current) {
      backRef.current.scrollTop = taRef.current.scrollTop;
      backRef.current.scrollLeft = taRef.current.scrollLeft;
    }
  };

  const onResizeRef = useRef(onResize);
  onResizeRef.current = onResize;

  // Keep the highlight layer and outline the same size as the textarea when it's resized
  useEffect(() => {
    const ta = taRef.current;
    if (!ta || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(() => {
      if (backRef.current) {
        backRef.current.style.height = `${ta.offsetHeight}px`;
        backRef.current.style.width = `${ta.offsetWidth}px`;
      }
      if (outlineRef.current) {
        outlineRef.current.style.height = `${ta.offsetHeight + NOTCH_OFFSET}px`;
        outlineRef.current.style.width = `${ta.offsetWidth}px`;
      }
      syncScroll();
      onResizeRef.current?.(); // let the parent re-measure
    });
    ro.observe(ta);
    return () => ro.disconnect();
  }, []);

  const ffs = fontFeatureSettings || "normal";
  const shared = {
    fontFamily: String(fontFamily ?? ""),
    fontSize,
    lineHeight,
    direction,
    fontFeatureSettings: ffs,
    MozFontFeatureSettings: ffs,
    WebkitFontFeatureSettings: ffs,
    padding: "8px",
    margin: 0,
    border: "1px solid transparent",
    borderRadius: 4,
    boxSizing: "border-box",
    whiteSpace: "pre-wrap",
    overflowWrap: "break-word",
    scrollbarGutter: "stable", // same wrap width in both layers
  };

  return (
    <Box
      sx={(theme) => ({
        position: "relative",
        display: "block",
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        mt: label ? `${NOTCH_OFFSET + 2}px` : 0,
        pb: 3.5,

        // Outline: same colors as MUI's OutlinedInput (used by Select)
        "& .hp-outline": {
          borderWidth: "1px",
          borderStyle: "solid",
          borderColor:
            theme.palette.mode === "light"
              ? "rgba(0, 0, 0, 0.23)"
              : "rgba(255, 255, 255, 0.23)",
          transition: theme.transitions.create(["border-color"]),
        },
        "& .hp-label": {
          color: theme.palette.text.secondary,
        },
        "&:hover .hp-outline": {
          borderColor: theme.palette.text.primary,
        },
        "&:focus-within .hp-outline": {
          borderColor: theme.palette.primary.main,
          borderWidth: "2px",
        },
        "&:focus-within .hp-label": {
          color: theme.palette.primary.main,
        },
      })}
    >
      <div
        ref={backRef}
        aria-hidden="true"
        style={{
          ...shared,
          position: "absolute",
          top: 0,
          left: 0,
          overflow: "hidden",
          color: "transparent",
          pointerEvents: "none",
          background: "#f5f5f5", // light grey, sized to the textarea
        }}
      >
        {segments.map((s, i) =>
          s.hit ? (
            <mark
              key={i}
              style={{
                background: "rgba(255, 200, 0, 0.5)",
                color: "transparent",
                borderRadius: 2,
                paddingBlock: highlightPadY,
                boxDecorationBreak: "clone", // keeps the padding when a highlight wraps across lines
                WebkitBoxDecorationBreak: "clone",
              }}
            >
              {s.text}
            </mark>
          ) : (
            <span key={i}>{s.text}</span>
          ),
        )}
        {"\n"}
      </div>
      <textarea
        ref={taRef}
        id={id}
        name={id}
        aria-label={label}
        value={value}
        onChange={onChange}
        onScroll={syncScroll}
        style={{
          ...shared,
          position: "relative",
          display: "block",
          width: "100%",
          maxWidth: "100%",
          minWidth: 0,
          height: defaultHeight,
          minHeight: defaultMinHeight,
          lineHeight: highlightLineHeight,
          resize: "both",
          overflowY: "auto",
          background: "transparent",
          color: "inherit",
          outline: "none", // the fieldset shows focus instead
        }}
      />
      <fieldset
        ref={outlineRef}
        aria-hidden="true"
        className="hp-outline"
        style={{
          direction,
          position: "absolute",
          top: -NOTCH_OFFSET,
          left: 0,
          margin: 0,
          padding: "0 8px",
          borderRadius: 4,
          boxSizing: "border-box",
          pointerEvents: "none",
          minWidth: 0,
        }}
      >
        {label && (
          <legend
            className="hp-label"
            style={{
              padding: "0 4px",
              fontSize: "0.75rem",
              lineHeight: `${NOTCH_OFFSET * 2}px`,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: "100%",
            }}
          >
            {label}
          </legend>
        )}
      </fieldset>
    </Box>
  );
}

HighlightedPreview.propTypes = {
  id: PropTypes.string.isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  fontFamily: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
  fontSize: PropTypes.string,
  lineHeight: PropTypes.string,
  direction: PropTypes.string,
  fontFeatureSettings: PropTypes.string,
  highlightStrings: PropTypes.arrayOf(PropTypes.string),
  defaultHeight: PropTypes.string,
  defaultMinHeight: PropTypes.string,
  highlightPadY: PropTypes.number,
  highlightLineHeight: PropTypes.string,
  onResize: PropTypes.func,
};
