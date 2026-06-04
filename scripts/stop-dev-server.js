/**
 * Stops Vite / vite-dev listeners on ports 5173–5199 (Windows-friendly).
 */
import {
  DEFAULT_DEV_PORT,
  MAX_DEV_PORT,
  releaseProjectDevServersInRange,
} from "./dev-port-utils.js";

const stopped = await releaseProjectDevServersInRange(DEFAULT_DEV_PORT, MAX_DEV_PORT);

if (stopped === 0) {
  console.log(`No stale dev server found on ports ${DEFAULT_DEV_PORT}–${MAX_DEV_PORT}.`);
} else {
  console.log(`Done. Stopped ${stopped} process(es).`);
}
