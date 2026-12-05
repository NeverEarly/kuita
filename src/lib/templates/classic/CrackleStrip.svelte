<script lang="ts">
  import { FRAME } from "./layout";
  import { cracklePaths } from "./patterns";
  import type { Palette } from "./variants";

  let { palette }: { palette: Palette } = $props();

  const clipId = $props.id();
  const top = FRAME.y + 16;
  const bottom = FRAME.bottom - 16;
  const x0 = 46;
  const x1 = 147;
  // The pattern overshoots the clip so its edges never show a seam.
  const { net, ribbon } = cracklePaths(x0 - 8, x1 + 8, top - 10, bottom + 10);
</script>

<clipPath id={clipId}>
  <rect x={x0} y={top} width={x1 - x0} height={bottom - top} />
</clipPath>
<rect x={x0} y={top} width={x1 - x0} height={bottom - top} fill={palette.strip} />
<g clip-path="url(#{clipId})">
  <path
    d={net}
    fill="none"
    stroke="#FFFFFF"
    stroke-opacity="0.7"
    stroke-width="1.6"
    transform="translate(0.8 0.8)"
  />
  <path d={net} fill="none" stroke={palette.stripLine} stroke-width="0.9" />
  <path d={ribbon} fill="none" stroke={palette.stripLine} stroke-width="1.1" stroke-opacity="0.9" />
</g>
<line x1={x0} y1={top} x2={x0} y2={bottom} stroke={palette.stripLine} stroke-width="1" />
<line
  x1="151"
  y1={FRAME.y + 14}
  x2="151"
  y2={FRAME.bottom - 14}
  stroke={palette.stripEdge}
  stroke-width="4"
/>
