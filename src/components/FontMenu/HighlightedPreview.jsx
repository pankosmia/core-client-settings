import { useEffect, useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { Box } from "@mui/material";
import { splitByHighlights } from "../helpers/featureHighlight";

export default function HighlightedPreview({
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
  onResize,
}) {
  const taRef = useRef(null);
  const backRef = useRef(null);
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

  // Keep the highlight layer the same size as the textarea when it's resized
  useEffect(() => {
    const ta = taRef.current;
    if (!ta || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(() => {
      if (backRef.current) {
        backRef.current.style.height = `${ta.offsetHeight}px`;
        backRef.current.style.width = `${ta.offsetWidth}px`;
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
      sx={{
        position: "relative",
        display: "block",
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        background: "white",
      }}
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
        value={value}
        onChange={onChange}
        onScroll={syncScroll}
        style={{
          ...shared,
          width: "100%",
          maxWidth: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          height: defaultHeight,
          minHeight: defaultMinHeight,
          resize: "both",
          overflowY: "auto",
          background: "transparent",
          border: "1px solid #ccc",
          color: "inherit",
        }}
      />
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
  onResize: PropTypes.func,
};
