<script lang="ts">
  import { FRAME } from "./layout";
  import type { ClassicVariant } from "./variants";

  let { variant }: { variant: ClassicVariant } = $props();

  const { x, y, right, bottom } = FRAME;
  const color = $derived(variant.palette.frame);

  // Greek-key corner: a bold square on the outer corner, a small one on the inner corner.
  const BIG = 26;
  const SMALL = 15;
  // Corner point and the direction (+1 or -1) pointing into the receipt.
  const cornerPoints: [cx: number, cy: number, sx: number, sy: number][] = [
    [x, y, 1, 1],
    [right, y, -1, 1],
    [x, bottom, 1, -1],
    [right, bottom, -1, -1],
  ];
  const corners = cornerPoints.map(([cx, cy, sx, sy]) => {
    const bigX = sx > 0 ? cx - 1 : cx - BIG + 1;
    const bigY = sy > 0 ? cy - 3 : cy - BIG + 3;
    return {
      bigX,
      bigY,
      smallX: sx > 0 ? cx + 13 : cx - 13 - SMALL,
      smallY: sy > 0 ? cy + 12 : cy - 12 - SMALL,
      notchX: bigX + (sx > 0 ? 7 : 13),
      notchY: bigY + (sy > 0 ? 7 : 15),
    };
  });
</script>

<rect
  x={x + 3}
  y={y + 3}
  width={right - x - 6}
  height={bottom - y - 6}
  fill="none"
  stroke={color}
  stroke-width={variant.frameWidth}
/>
<rect
  x={x + 13}
  y={y + 13}
  width={right - x - 26}
  height={bottom - y - 26}
  fill="none"
  stroke={color}
  stroke-width="2.5"
/>
{#if variant.cornerKeys}
  {#each corners as corner, i (i)}
    <rect
      x={corner.bigX}
      y={corner.bigY}
      width={BIG}
      height={BIG}
      fill={variant.palette.paper}
      stroke={color}
      stroke-width="4.5"
    />
    <rect
      x={corner.smallX}
      y={corner.smallY}
      width={SMALL}
      height={SMALL}
      fill={variant.palette.paper}
      stroke={color}
      stroke-width="2.5"
    />
    <rect
      x={corner.notchX}
      y={corner.notchY}
      width="6"
      height="4"
      rx="1.5"
      fill={color}
      opacity="0.7"
    />
  {/each}
{/if}
