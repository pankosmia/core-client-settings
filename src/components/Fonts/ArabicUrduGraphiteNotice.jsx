import { useContext } from "react";
import PropTypes from "prop-types";
import { Tooltip } from "@mui/material";
import WarningSharpIcon from "@mui/icons-material/WarningSharp";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext as I18nContext } from "pankosmia-rcl";

/** Shown when an Awami font is selected without Graphite */
export default function ArabicUrduGraphiteNotice({
  isFirefox,
  adjSelectedFontClass,
}) {
  const { i18nRef } = useContext(I18nContext);
  return (
    <>
      <Tooltip
        title={[
          doI18n("pages:core-settings:replace_noto", i18nRef.current),
          !isFirefox &&
            doI18n("pages:core-settings:graphite_support", i18nRef.current),
        ]
          .filter(Boolean)
          .join(" ")}
        placement="right"
      >
        <WarningSharpIcon
          style={{ color: "yellow", background: "black", margin: "auto 9px" }}
        />
      </Tooltip>
      <div
        className={adjSelectedFontClass}
        style={{ margin: "auto 0", fontSize: "100%" }}
      >
        {doI18n("pages:core-settings:best_with", i18nRef.current)}{" "}
        {isFirefox &&
          doI18n("pages:core-settings:graphite_is_off", i18nRef.current)}
      </div>
    </>
  );
}

ArabicUrduGraphiteNotice.propTypes = {
  /** Is the Browser Firefox? */
  isFirefox: PropTypes.bool.isRequired,
  /** Selected Font Class */
  adjSelectedFontClass: PropTypes.string.isRequired,
};
