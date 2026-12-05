export interface Palette {
  paper: string;
  frame: string;
  title: string;
  text: string;
  rule: string;
  strip: string;
  /** Pattern strokes inside the strip. */
  stripLine: string;
  stripEdge: string;
  box: string;
  boxLight: string;
  ink: string;
}

export interface ClassicVariant {
  palette: Palette;
  underline: { color: string; dash: string | null; width: number };
  frameWidth: number;
  /** Greek-key squares on the frame corners. */
  cornerKeys: boolean;
  strip: "caption" | "crackle";
}

/** Each colour is its own design: palette, strip pattern, corners, and line style differ. */
export const CLASSIC_VARIANTS = {
  blue: {
    palette: {
      paper: "#F9FBFD",
      frame: "#52708F",
      title: "#142248",
      text: "#1B2A4A",
      rule: "#0E1A3D",
      strip: "#E3EAF3",
      stripLine: "#AEBED2",
      stripEdge: "#52708F",
      box: "#DCE3EE",
      boxLight: "#F1F5FA",
      ink: "#1A1A1F",
    },
    underline: { color: "#2A3550", dash: "5 3", width: 1.3 },
    frameWidth: 5,
    cornerKeys: true,
    strip: "caption",
  },
  brown: {
    palette: {
      paper: "#F9F6F1",
      frame: "#7F5A3B",
      title: "#2D0E01",
      text: "#2A2420",
      rule: "#836143",
      strip: "#E7D9C8",
      stripLine: "#BC9F82",
      stripEdge: "#8C6A4E",
      box: "#EADFD3",
      boxLight: "#F3ECE3",
      ink: "#1A1A1F",
    },
    underline: { color: "#3A3430", dash: null, width: 1.4 },
    frameWidth: 6,
    cornerKeys: false,
    strip: "crackle",
  },
} as const satisfies Record<string, ClassicVariant>;

export type ClassicColorId = keyof typeof CLASSIC_VARIANTS;
