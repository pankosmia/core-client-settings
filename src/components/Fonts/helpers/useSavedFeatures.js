import { useCallback, useMemo } from "react";
import { postEmpty } from "pankosmia-lib/http";

/** "Pankosmia-Gentium Book" -> "Gentium_Book" (user_settings key and POST path name) */
export const toFeatureFontKey = (fontName) =>
  String(fontName).replace("Pankosmia-", "").replace(/ /g, "_");

/**
 * Saved font-feature values from user_settings (typographyRef.current.features).
 * Writes update typographyRef as well as the server, so values survive leaving the page.
 */
export default function useSavedFeatures(typographyRef) {
  /** { featureName: value } for one weight ({} if none saved) */
  const read = useCallback(
    (fontKey) =>
      Object.fromEntries(
        (typographyRef.current?.features?.[fontKey] ?? []).map((f) => [
          f.key,
          f.value,
        ]),
      ),
    [typographyRef],
  );

  /** Save one feature value for one weight */
  const write = useCallback(
    (fontKey, name, value) => {
      const typography = typographyRef.current;
      if (typography) {
        const features = typography.features ?? (typography.features = {});
        const list = features[fontKey] ?? [];
        features[fontKey] = list.some((f) => f.key === name)
          ? list.map((f) => (f.key === name ? { ...f, value } : f))
          : [...list, { key: name, value }];
      }
      postEmpty(
        `/api/settings/typography-feature/${fontKey}/${name}/${value}`,
      ).then();
    },
    [typographyRef],
  );

  return useMemo(() => ({ read, write }), [read, write]);
}
