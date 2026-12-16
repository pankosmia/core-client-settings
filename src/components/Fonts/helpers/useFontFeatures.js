import { useEffect, useRef, useState } from "react";
import { postEmpty } from "pankosmia-lib/http";
import usePrevious from "./usePrevious";
import {
  getFeatureDefaults,
  toFfsCss,
  toFeaturePath,
} from "./featureHighlight";

/**
 * Feature state for one script.
 *  resetMode "defaults": reset to defaults, find changes by position (Base, Myanmar)
 *  resetMode "empty": reset to [] (FontFeatures fills defaults from its own options list),
 *                     find changes by name (Arabic/Urdu)
 *  parentFfsId undefined -> the Ffs id is kept here instead of in the parent (Arabic/Urdu)
 */
export default function useFontFeatures({
  enabled,
  resetMode,
  fonts,
  ffsArr,
  isGraphite,
  parentFfsId,
  selectedIdStr,
  fontName,
}) {
  const tracksOwnFfsId = parentFfsId === undefined;

  // Available font font-feature-setting (Ffs) by selection
  const [featureFfsArr, setFeatureFfsArr] = useState([]);
  // Font-feature-settings (Ffs) id (for lookup), when not kept by the parent
  const [ownFfsId, setOwnFfsId] = useState([]);
  // Default settings (ideally the user's last settings, eventually, maybe...)
  const [fontSettings, setFontSettings] = useState([]);
  // Font-feature-settings CSS (string for application in css)
  const [ffsCss, setFfsCss] = useState("");
  // Last feature changed by the user (drives preview highlighting)
  const [activeFeature, setActiveFeature] = useState("");

  /** Ffs id and options array for a font id */
  const ffsForId = (id) => {
    const settingId = fonts
      .filter((f) => f.id === id)
      .map((f) => f.settings_id);
    return {
      settingId,
      fontFfsArr: ffsArr.filter((item) => settingId.includes(item.name)),
    };
  };

  /** INITIAL options array (Ffs id from the parent) */
  useEffect(() => {
    if (!enabled || tracksOwnFfsId) return;
    setFeatureFfsArr(ffsArr.filter((item) => parentFfsId.includes(item.name)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ffsArr, parentFfsId]);

  /** INITIAL options array (*** Pattern differs because Awami Nastaliq requires Graphite ***) */
  useEffect(() => {
    if (!enabled || !tracksOwnFfsId) return;
    const { settingId, fontFfsArr } = ffsForId(selectedIdStr);
    setOwnFfsId(settingId);
    setFeatureFfsArr(fontFfsArr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ffsArr, selectedIdStr, fonts]);

  // Skips one run of the "which feature changed?" effect after a font change
  const skipFeatureDiffRef = useRef(false);

  /** Reset feature state when the font changes (dropdown, weight, or restore) */
  const resetFeatureState = (id) => {
    if (!enabled) return;
    const { settingId, fontFfsArr } = ffsForId(id);
    skipFeatureDiffRef.current = true;
    if (tracksOwnFfsId) setOwnFfsId(settingId);
    setFeatureFfsArr(fontFfsArr);
    setFontSettings(
      resetMode === "empty" ? [] : getFeatureDefaults(fontFfsArr, isGraphite),
    );
    setFfsCss("");
    setActiveFeature("");
  };

  const ffsFontName = String(fontName)
    .replace("Pankosmia-", "")
    .replace(/ /g, "_");

  /** Build CSS string and post changed features */
  useEffect(() => {
    if (fontSettings.length === 0) return;
    const next = toFfsCss(fontSettings);
    const nextArr = next.split(",");
    if (ffsCss !== "") {
      const prevArr = ffsCss.split(",");
      for (let i = 0; i < prevArr.length; i++) {
        if (nextArr[i] !== prevArr[i]) {
          postEmpty(
            `/api/settings/typography-feature/${ffsFontName}/${toFeaturePath(nextArr[i])}`,
          ).then();
        }
      }
    }
    setFfsCss(next);
  }, [ffsCss, fontSettings, ffsFontName]);

  const prevSettings = usePrevious(fontSettings);

  /** Find the feature that was just changed (by position) */
  useEffect(() => {
    if (resetMode !== "defaults") return;
    if (skipFeatureDiffRef.current) {
      skipFeatureDiffRef.current = false;
      return;
    }
    if (!fontSettings.length) return;
    const baseline =
      prevSettings && prevSettings.length
        ? prevSettings
        : getFeatureDefaults(featureFfsArr, isGraphite);
    const changed = fontSettings.find((s, i) => {
      const before = baseline[i];
      return (
        before &&
        before.name === s.name &&
        String(before.value) !== String(s.value)
      );
    });
    if (changed) setActiveFeature(changed.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontSettings, prevSettings, featureFfsArr, isGraphite]);

  /** Find the feature the user just changed (compared by name, not position) */
  useEffect(() => {
    if (resetMode !== "empty") return;
    if (!fontSettings.length) return;
    // First non-empty settings after a reset are the defaults being filled in
    if (skipFeatureDiffRef.current) {
      skipFeatureDiffRef.current = false;
      return;
    }
    if (!prevSettings || !prevSettings.length) return;
    const changed = fontSettings.find((s) => {
      const before = prevSettings.find((p) => p.name === s.name);
      return before && String(before.value) !== String(s.value);
    });
    if (changed) setActiveFeature(changed.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontSettings, prevSettings]);

  return {
    featureFfsArr,
    ffsId: tracksOwnFfsId ? ownFfsId : parentFfsId,
    fontSettings,
    setFontSettings,
    ffsCss,
    activeFeature,
    resetFeatureState,
  };
}
