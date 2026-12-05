<script lang="ts">
  import { t } from "$lib/i18n";
  import { SERIF_FONT } from "../fonts";
  import { FRAME } from "./layout";
  import { guillochePath } from "./patterns";
  import type { Palette } from "./variants";

  let { palette }: { palette: Palette } = $props();

  const clipId = $props.id();
  const top = FRAME.y + 14;
  const bottom = FRAME.bottom - 14;
  const x0 = FRAME.x + 14;
  const x1 = 153;
  const cx = (x0 + x1) / 2;
  const cy = (top + bottom) / 2;
  const waves = guillochePath(x0, x1, top, bottom);
  const diamond = (y: number) =>
    `M${cx} ${y - 9} L${cx + 6} ${y} L${cx} ${y + 9} L${cx - 6} ${y} Z`;
</script>

<clipPath id={clipId}>
  <rect x={x0} y={top} width={x1 - x0} height={bottom - top} />
</clipPath>
<rect x={x0} y={top} width={x1 - x0} height={bottom - top} fill={palette.strip} />
<g clip-path="url(#{clipId})">
  <path d={waves} fill="none" stroke={palette.stripLine} stroke-width="0.7" />
  <text
    x={cx}
    y={cy}
    transform="rotate(-90 {cx} {cy})"
    font-family={SERIF_FONT}
    font-size="26"
    letter-spacing="9"
    fill={palette.frame}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {t.receipt.stripCaption}
  </text>
  <path d={diamond(cy - 230)} fill={palette.frame} />
  <path d={diamond(cy + 230)} fill={palette.frame} />
</g>
<line x1="155" y1={top} x2="155" y2={bottom} stroke={palette.stripEdge} stroke-width="3.5" />
