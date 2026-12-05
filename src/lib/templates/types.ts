import type { Component } from "svelte";

/**
 * A drawn signature (one SVG path) or an uploaded image, in receipt units.
 * Both are centred on (0, 0), so any template can place them at its own anchor.
 */
export type Artwork =
  | { kind: "path"; d: string; width: number }
  | { kind: "image"; src: string; width: number; height: number };

/** Offset and scale relative to where the template places the artwork by default. */
export interface Placement {
  dx: number;
  dy: number;
  scale: number;
}

export interface ReceiptData {
  title: string;
  number: string;
  from: string;
  /** Whole rupiah; 0 means not filled in. */
  amount: number;
  purpose: string;
  city: string;
  /** ISO yyyy-mm-dd, empty when not set. */
  date: string;
  receiver: string;
  signature: Artwork | null;
  signaturePlacement: Placement;
  stamp: Artwork | null;
  stampPlacement: Placement;
}

export interface ReceiptProps<ColorId extends string> {
  data: ReceiptData;
  color: ColorId;
}

export interface TemplateColor<ColorId extends string> {
  id: ColorId;
  /** Main colour of the design, for swatches in the Tampilan tab. */
  swatch: string;
}

export interface Point {
  x: number;
  y: number;
}

/** Where a template puts the movable signature and stamp, in receipt units. */
export interface ArtworkAnchors {
  signature: Point;
  stamp: Point;
  /** Artwork centres stay inside this area when the user drags them. */
  area: { x1: number; y1: number; x2: number; y2: number };
}

export interface TemplateDefinition<Id extends string, ColorId extends string> {
  id: Id;
  /** At least one; the first is the default until the user picks another. */
  colors: readonly [TemplateColor<ColorId>, ...TemplateColor<ColorId>[]];
  component: Component<ReceiptProps<ColorId>>;
  /** The SVG viewBox every colour of the template uses. */
  view: { x: number; y: number; width: number; height: number };
  artwork: ArtworkAnchors;
}
