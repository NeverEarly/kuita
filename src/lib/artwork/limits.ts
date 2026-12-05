import type { ArtworkKind } from "$lib/i18n";

/** Largest default size of new artwork in receipt units; the user can scale it afterwards. */
export const ARTWORK_MAX_SIZE: Record<ArtworkKind, { width: number; height: number }> = {
  signature: { width: 250, height: 130 },
  stamp: { width: 180, height: 180 },
};

/** Scale range for resizing artwork in the preview. */
export const ARTWORK_SCALE = { min: 0.4, max: 2.5 } as const;
