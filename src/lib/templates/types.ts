import type { Component } from "svelte";

/** A drawn signature (one SVG path) or an uploaded image with its natural size in receipt units. */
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

export interface TemplateDefinition<Id extends string, ColorId extends string> {
  id: Id;
  colors: readonly TemplateColor<ColorId>[];
  component: Component<ReceiptProps<ColorId>>;
}
