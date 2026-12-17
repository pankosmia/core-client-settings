import { useCallback, useMemo, useRef } from "react";
import { postEmpty } from "pankosmia-lib/http";

/** "Pankosmia-Gentium Book" -> "Gentium_Book" (user_settings key and POST path name) */
export const toFeatureFontKey = (fontName) =>
  String(fontName).replace("Pankosmia-", "").replace(/ /g, "_");

/**
 * Saved font-feature values from user_settings (typographyRef.current.features),
 * cached as { fontKey: { featureName: value } } and kept current as values are written.
 */
export default function useSavedFeatures(typographyRef) {
  const cacheRef = useRef(null);

  const getCache = useCallback(() => {
    if (cacheRef.current) return cacheRef.current;
    const src = typographyRef.current?.features;
    if (!src) return {}; // not loaded yet: try again on the next read
    cacheRef.current = Object.fromEntries(
      Object.entries(src).map(([fontKey, list]) => [
        fontKey,
        Object.fromEntries(list.map((f) => [f.key, f.value])),
      ]),
    );
    return cacheRef.current;
  }, [typographyRef]);

  /** { featureName: value } for one weight ({} if none saved) */
  const read = useCallback((fontKey) => getCache()[fontKey] ?? {}, [getCache]);

  /** Save one feature value for one weight */
  const write = useCallback(
    (fontKey, name, value) => {
      const cache = getCache();
      if (cacheRef.current)
        cache[fontKey] = { ...cache[fontKey], [name]: value };
      postEmpty(
        `/api/settings/typography-feature/${fontKey}/${name}/${value}`,
      ).then();
    },
    [getCache],
  );

  return useMemo(() => ({ read, write }), [read, write]);
}
