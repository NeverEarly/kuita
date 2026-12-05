<script lang="ts">
  import { ARTWORK_SCALE } from "$lib/artwork/limits";
  import { artworkBox, type Box } from "$lib/artwork/bounds";
  import { editor } from "$lib/editor/editor.svelte";
  import type { ArtworkKind } from "$lib/i18n";
  import { round1 } from "$lib/templates/math";

  /*
   * The receipt with signature and stamp that can be moved and resized (U10).
   * Hit areas and the selection live in an overlay SVG, so the receipt itself stays
   * exactly what gets exported.
   */

  // Stamp first, so the signature on top also wins the hit test (K5).
  const KINDS: readonly ArtworkKind[] = ["stamp", "signature"];

  const view = $derived(editor.template.view);
  const anchors = $derived(editor.template.artwork);

  let overlay = $state<SVGSVGElement>();
  let width = $state(0);
  /** Receipt units per screen pixel, so handles keep their on-screen size. */
  const unit = $derived(width ? view.width / width : 1);

  /** Artwork box after placement, in receipt units. */
  function placedBox(kind: ArtworkKind): Box | null {
    const artwork = editor[kind];
    if (!artwork) return null;
    const box = artworkBox(artwork);
    const { dx, dy, scale } = editor.placement(kind);
    const anchor = anchors[kind];
    return {
      x: anchor.x + dx + box.x * scale,
      y: anchor.y + dy + box.y * scale,
      width: box.width * scale,
      height: box.height * scale,
    };
  }

  const selection = $derived.by(() => {
    const kind = editor.selectedArtwork;
    const box = kind && placedBox(kind);
    if (!kind || !box) return null;
    const pad = 6 * unit;
    return {
      kind,
      x: box.x - pad,
      y: box.y - pad,
      width: box.width + pad * 2,
      height: box.height + pad * 2,
    };
  });

  function toReceipt(event: PointerEvent): DOMPoint {
    const matrix = overlay?.getScreenCTM()?.inverse();
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
  }

  const clamp = (value: number, min: number, max: number): number =>
    Math.min(max, Math.max(min, value));

  /** Drag to move, drag the corner handle to scale. */
  function startDrag(event: PointerEvent, kind: ArtworkKind, resize: boolean): void {
    if (event.button > 0) return;
    event.preventDefault();
    event.stopPropagation();
    editor.selectedArtwork = kind;
    const target = event.currentTarget as Element;
    target.setPointerCapture(event.pointerId);

    const start = editor.placement(kind);
    const anchor = anchors[kind];
    const area = anchors.area;
    const origin = toReceipt(event);
    const centre = { x: anchor.x + start.dx, y: anchor.y + start.dy };
    const startDistance = Math.max(Math.hypot(origin.x - centre.x, origin.y - centre.y), 1);

    const move = (moveEvent: PointerEvent): void => {
      const point = toReceipt(moveEvent);
      const next = resize
        ? {
            ...start,
            scale:
              Math.round(
                clamp(
                  (start.scale * Math.hypot(point.x - centre.x, point.y - centre.y)) /
                    startDistance,
                  ARTWORK_SCALE.min,
                  ARTWORK_SCALE.max,
                ) * 100,
              ) / 100,
          }
        : {
            ...start,
            dx: round1(
              clamp(start.dx + point.x - origin.x, area.x1 - anchor.x, area.x2 - anchor.x),
            ),
            dy: round1(
              clamp(start.dy + point.y - origin.y, area.y1 - anchor.y, area.y2 - anchor.y),
            ),
          };
      editor.setPlacement(kind, next);
    };
    const end = (): void => {
      target.removeEventListener("pointermove", move as EventListener);
      target.removeEventListener("pointerup", end);
      target.removeEventListener("pointercancel", end);
    };
    target.addEventListener("pointermove", move as EventListener);
    target.addEventListener("pointerup", end);
    target.addEventListener("pointercancel", end);
  }
</script>

<svelte:window
  onkeydown={(event: KeyboardEvent) => {
    if (event.key === "Escape") editor.selectedArtwork = null;
  }}
/>

<div class="relative" bind:clientWidth={width}>
  <div class="paper-shadow [&>svg]:block [&>svg]:h-auto [&>svg]:w-full">
    <editor.template.component data={editor.data} color={editor.color} />
  </div>
  <svg
    bind:this={overlay}
    class="absolute inset-0 size-full touch-none"
    viewBox="{view.x} {view.y} {view.width} {view.height}"
    aria-hidden="true"
    onpointerdown={() => (editor.selectedArtwork = null)}
  >
    {#each KINDS as kind (kind)}
      {@const box = placedBox(kind)}
      {#if box}
        <rect
          {...box}
          fill="transparent"
          class="cursor-move"
          role="presentation"
          onpointerdown={(event) => {
            startDrag(event, kind, false);
          }}
        />
      {/if}
    {/each}
    {#if selection}
      <rect
        x={selection.x}
        y={selection.y}
        width={selection.width}
        height={selection.height}
        rx={4 * unit}
        fill="none"
        stroke="var(--color-accent)"
        stroke-width={1.5 * unit}
        pointer-events="none"
      />
      <circle
        cx={selection.x + selection.width}
        cy={selection.y + selection.height}
        r={8 * unit}
        fill="#fff"
        stroke="var(--color-accent)"
        stroke-width={2 * unit}
        class="cursor-nwse-resize"
        role="presentation"
        onpointerdown={(event) => {
          startDrag(event, selection.kind, true);
        }}
      />
    {/if}
  </svg>
</div>
