import { postEmpty } from "pankosmia-lib/http";

/**
 * Sends settings POSTs one at a time, in order, so the server never writes
 * user_settings for two of our requests at once.
 */
let chain = Promise.resolve();

export const queuePost = (url) => {
  const next = chain.then(() => postEmpty(url));
  chain = next.catch(() => {}); // one failure doesn't block the rest
  return next;
};
