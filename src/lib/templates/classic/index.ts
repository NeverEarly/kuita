import type { TemplateDefinition } from "../types";
import ClassicReceipt from "./ClassicReceipt.svelte";
import { ARTWORK, VIEW } from "./layout";
import { CLASSIC_VARIANTS, type ClassicColorId } from "./variants";

export const classicTemplate: TemplateDefinition<"classic", ClassicColorId> = {
  id: "classic",
  colors: [
    { id: "blue", swatch: CLASSIC_VARIANTS.blue.palette.frame },
    { id: "brown", swatch: CLASSIC_VARIANTS.brown.palette.frame },
  ],
  component: ClassicReceipt,
  view: VIEW,
  artwork: ARTWORK,
};
