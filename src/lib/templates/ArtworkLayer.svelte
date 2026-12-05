<script lang="ts">
  import { round1 } from "./math";
  import type { Artwork, Placement } from "./types";

  interface Props {
    artwork: Artwork;
    placement: Placement;
    /** Default centre on the template, in receipt units. */
    cx: number;
    cy: number;
  }

  let { artwork, placement, cx, cy }: Props = $props();

  // Scale around the default centre, then move by the user's offset.
  const transform = $derived(
    `translate(${round1(cx + placement.dx)} ${round1(cy + placement.dy)}) ` +
      `scale(${placement.scale}) translate(${-cx} ${-cy})`,
  );
</script>

<g {transform}>
  {#if artwork.kind === "path"}
    <path
      d={artwork.d}
      fill="none"
      stroke="#111"
      stroke-width={artwork.width}
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  {:else}
    <image
      href={artwork.src}
      x={round1(cx - artwork.width / 2)}
      y={round1(cy - artwork.height / 2)}
      width={round1(artwork.width)}
      height={round1(artwork.height)}
    />
  {/if}
</g>
