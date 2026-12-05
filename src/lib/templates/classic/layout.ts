/*
 * Coordinates are SVG user units. The receipt is drawn in a 1752 x 862 viewBox
 * (outer frame edge to outer frame edge plus a small margin for corner ornaments).
 * Outside the frame stays transparent so the exported PNG has no white edges.
 */
export const VIEW = { x: 10, y: 10, width: 1752, height: 862 } as const;
export const FRAME = { x: 20, y: 20, right: 1752, bottom: 862 } as const;

export const LAYOUT = {
  contentX: 215,
  contentRight: 1690,
  title: { y: 145, size: 100, minSize: 56 },
  rule: { y: 169 },
  number: { x: 1260, y: 80, width: 430, height: 72, size: 33, minSize: 20 },
  labelX: 215,
  colonX: 532,
  valueX: 580,
  labelSize: 32,
  rows: { from: 243, amount: 318, words: 398, purpose: 483 },
  lineOffset: 10,
  valueSize: 40,
  wordsBox: { x: 572, y: 350, width: 1118, height: 72 },
  purposeLine2: { y: 553, width: 560 },
  sign: {
    cx: 1467,
    cityY: 552,
    roleY: 601,
    lineY: 737,
    lineX1: 1255,
    lineX2: 1678,
    nameY: 781,
    captionY: 815,
    maxWidth: 440,
  },
  money: { x: 205, y: 662, width: 605, height: 125 },
} as const;

/** Default centres of the movable artwork; the stamp sits behind and left of the signature. */
export const ARTWORK = {
  signature: { x: 1483, y: 681 },
  stamp: { x: 1397, y: 680 },
  area: { x1: 220, y1: 70, x2: 1690, y2: 830 },
} as const;
