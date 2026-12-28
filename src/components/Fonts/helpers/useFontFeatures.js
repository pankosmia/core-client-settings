import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getFeatureDefaults,
  toFfsCss,
  withoutFeatures,
} from "./featureHighlight";
import { toFeatureFontKey } from "./useSavedFeatures";

const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

/**
 * Feature state for one script. Values are common to every weight of a font family:
 * read from user_settings when a family is shown, and written to every weight on change.
 */
export default function useFontFeatures({
  enabled,
  fonts,
  selectedIdStr,
  ffsArr,
  suppressedFeatures,
  isGraphite,
  savedFeatures,
}) {
  const selectedFont = fonts.find((f) => f.id === selectedIdStr);
  // settings_id: lookup in fontFeatureSettings ("" = no feature settings)
  const family = enabled && selectedFont ? selectedFont.settings_id : "";
  const familyName = selectedFont ? selectedFont.family : "";
  const fontKey = selectedFont ? toFeatureFontKey(selectedFont.name) : "";

  /** Every weight in the family (user_settings keys) */
  const weightKeys = useMemo(
    () =>
      family
        ? fonts
            .filter((f) => f.settings_id === family)
            .map((f) => toFeatureFontKey(f.name))
        : [],
    [fonts, family],
  );

  // Available font font-feature-setting (Ffs) by selection
  const featureFfsArr = useMemo(
    () => (family ? ffsArr.filter((item) => item.name === family) : []),
    [ffsArr, family],
  );
  // Options shown (minus any suppressed features, e.g. Awami's wdsp and punc)
  const options = useMemo(
    () =>
      featureFfsArr.length && suppressedFeatures?.length
        ? withoutFeatures(featureFfsArr, suppressedFeatures)
        : featureFfsArr,
    [featureFfsArr, suppressedFeatures],
  );

  const defaults = useMemo(
    () => getFeatureDefaults(options, isGraphite),
    [options, isGraphite],
  );
  // Every feature of the font, including any not shown
  const allDefaults = useMemo(
    () => getFeatureDefaults(featureFfsArr, isGraphite),
    [featureFfsArr, isGraphite],
  );

  const [fontSettings, setFontSettings] = useState([]);
  // Last feature changed by the user (drives preview highlighting)
  const [activeFeature, setActiveFeature] = useState("");

  // Saved values as a string: re-runs the effect when they change, but not on
  // a weight change (values are common to every weight, so the string is unchanged)
  const savedSig = fontKey ? JSON.stringify(savedFeatures.read(fontKey)) : "{}";

  /** Saved values when a family is shown or its saved values change; defaults for missing features */
  useEffect(() => {
    const saved = JSON.parse(savedSig);
    setFontSettings(
      defaults.map((d) =>
        has(saved, d.name) ? { name: d.name, value: saved[d.name] } : d,
      ),
    );
  }, [family, defaults, savedSig]);

  /** Clear the highlight only when a different family is shown */
  useEffect(() => {
    setActiveFeature("");
  }, [family]);

  useEffect(() => {
    console.log("[ffs] fontSettings now", family, fontSettings);
  }, [fontSettings, family]);

  /** One feature changed: apply to every weight in the family */
  const onFeatureChange = useCallback(
    (name, value) => {
      weightKeys.forEach((key) => savedFeatures.write(key, name, value));
      setFontSettings((prev) =>
        prev.map((s) => (s.name === name ? { ...s, value } : s)),
      );
      setActiveFeature(name);
    },
    [weightKeys, savedFeatures],
  );

  /** Reset <family> settings: every feature's default, to every weight (unchanged values are skipped) */
  const resetFamily = useCallback(() => {
    weightKeys.forEach((key) =>
      allDefaults.forEach((d) => savedFeatures.write(key, d.name, d.value)),
    );
    setFontSettings(defaults);
    setActiveFeature("");
  }, [weightKeys, allDefaults, defaults, savedFeatures]);

  const isFamilyDefault = weightKeys.every((key) => {
    const saved = savedFeatures.read(key);
    return allDefaults.every(
      (d) => !has(saved, d.name) || String(saved[d.name]) === String(d.value),
    );
  });

  // Font-feature-settings CSS (string for application in css)
  const ffsCss = useMemo(() => toFfsCss(fontSettings), [fontSettings]);

  return {
    featureFfsArr,
    options,
    familyName,
    fontSettings,
    ffsCss,
    activeFeature,
    onFeatureChange,
    resetFamily,
    isFamilyDefault,
  };
}
