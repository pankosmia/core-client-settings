import { useCallback, useMemo } from "react";
import { queuePost } from "./settingsQueue";

/** "Pankosmia-Gentium Book" -> "Gentium_Book" (user_settings key and POST path name) */
export const toFeatureFontKey = (fontName) =>
  String(fontName).replace("Pankosmia-", "").replace(/ /g, "_");

const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

/**
 * Stored in sessionStorage (per browser tab), not module memory, because:
 * - typographyRef.current can be replaced by an object without `features`
 *   (seen after a font_set change), losing the server values;
 * - the module can be re-evaluated without a page reload, losing module variables.
 * SERVER_KEY: last server values seen per weight { fontKey: { name: value } }
 * WRITES_KEY: every value written this session  { fontKey: { name: value } }
 */
const SERVER_KEY = "ffs-server-features";
const WRITES_KEY = "ffs-session-writes";

const load = (key) => {
  try {
    return JSON.parse(sessionStorage.getItem(key)) || {};
  } catch {
    return {};
  }
};
const save = (key, value) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: values still apply for this render */
  }
};

export default function useSavedFeatures(typographyRef) {
  /** { featureName: value } for one weight ({} if none saved) */
  const read = useCallback(
    (fontKey) => {
      const server = load(SERVER_KEY);
      const fromRef = typographyRef.current?.features?.[fontKey];
      if (fromRef) {
        server[fontKey] = Object.fromEntries(
          fromRef.map((f) => [f.key, f.value]),
        );
        save(SERVER_KEY, server);
      }
      return { ...server[fontKey], ...load(WRITES_KEY)[fontKey] };
    },
    [typographyRef],
  );

  /** Save one feature value for one weight (skipped if that value is already saved) */
  const write = useCallback(
    (fontKey, name, value) => {
      const saved = read(fontKey);
      if (has(saved, name) && String(saved[name]) === String(value)) return;
      const writes = load(WRITES_KEY);
      writes[fontKey] = { ...writes[fontKey], [name]: value };
      save(WRITES_KEY, writes);
      queuePost(`/api/settings/typography-feature/${fontKey}/${name}/${value}`);
    },
    [read],
  );

  return useMemo(() => ({ read, write }), [read, write]);
}
