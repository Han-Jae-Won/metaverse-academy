let depth = 0;

/** True while a save is being written into the stores, so restored coins don't count as newly earned. */
export const isRestoring = () => depth > 0;

export function restoring(fn: () => void) {
  depth++;
  try {
    fn();
  } finally {
    depth--;
  }
}
