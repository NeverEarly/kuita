<script lang="ts">
  import type { Attachment } from "svelte/attachments";
  import { on } from "svelte/events";
  import { artworkBox, type Box } from "$lib/artwork/bounds";
  import { editor } from "$lib/editor/editor.svelte";
  import type { ArtworkKind } from "$lib/i18n";
  import { clampPlacement } from "$lib/templates";
  import { clamp, round1 } from "$lib/templates/math";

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

  /**
   * Artwork box after placement, in receipt units, with room around it. The same box is
   * the hit area and the selection outline, so a tap inside the outline grabs the artwork.
   * A drawn signature's box leaves out its stroke, so half the stroke is added back.
   */
  function placedBox(kind: ArtworkKind): Box | null {
    const artwork = editor[kind];
    if (!artwork) return null;
    const box = artworkBox(artwork);
    const { dx, dy, scale } = editor.placement(kind);
    const anchor = anchors[kind];
    const pad = 6 * unit + (artwork.kind === "path" ? (artwork.width * scale) / 2 : 0);
    return {
      x: anchor.x + dx + box.x * scale - pad,
      y: anchor.y + dy + box.y * scale - pad,
      width: box.width * scale + pad * 2,
      height: box.height * scale + pad * 2,
    };
  }

  const selection = $derived.by(() => {
    const kind = editor.selectedArtwork;
    const box = kind && placedBox(kind);
    return kind && box ? { kind, ...box } : null;
  });

  const HANDLE_RADIUS = 8;
  /** The handle stays inside the receipt, so a large artwork can still be scaled back down. */
  const handle = $derived.by(() => {
    if (!selection) return null;
    const r = HANDLE_RADIUS * unit;
    return {
      kind: selection.kind,
      x: clamp(selection.x + selection.width, view.x + r, view.x + view.width - r),
      y: clamp(selection.y + selection.height, view.y + r, view.y + view.height - r),
    };
  });

  /** Keeps the page from scrolling or zooming while a finger drags the artwork. */
  const holdTouch: Attachment<SVGElement> = (node) =>
    on(
      node,
      "touchstart",
      (event) => {
        event.preventDefault();
      },
      { passive: false },
    );

  /** Pointer position in receipt units, or null while the overlay has no layout. */
  function toReceipt(event: PointerEvent): DOMPoint | null {
    const matrix = overlay?.getScreenCTM();
    return matrix
      ? new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
      : null;
  }

  /** Drag to move, drag the corner handle to scale. One finger at a time. */
  function startDrag(event: PointerEvent, kind: ArtworkKind, resize: boolean): void {
    if (!event.isPrimary || event.button > 0) return;
    const origin = toReceipt(event);
    if (!origin) return;
    event.preventDefault();
    event.stopPropagation();
    editor.selectedArtwork = kind;
    const target = event.currentTarget as SVGElement;
    target.setPointerCapture(event.pointerId);

    const start = editor.placement(kind);
    const anchor = anchors[kind];
    const centre = { x: anchor.x + start.dx, y: anchor.y + start.dy };
    const startDistance = Math.max(Math.hypot(origin.x - centre.x, origin.y - centre.y), 1);

    const move = (moveEvent: PointerEvent): void => {
      if (moveEvent.pointerId !== event.pointerId) return;
      const point = toReceipt(moveEvent);
      if (!point) return;
      // Rounded before clamping; the bounds need no more precision, so they are kept exactly.
      const next = resize
        ? {
            ...start,
            scale:
              Math.round(
                ((start.scale * Math.hypot(point.x - centre.x, point.y - centre.y)) /
                  startDistance) *
                  100,
              ) / 100,
          }
        : {
            ...start,
            dx: round1(start.dx + point.x - origin.x),
            dy: round1(start.dy + point.y - origin.y),
          };
      editor.setPlacement(kind, clampPlacement(next, anchor, anchors.area));
    };
    const end = (endEvent: PointerEvent): void => {
      if (endEvent.pointerId !== event.pointerId) return;
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", end);
      target.removeEventListener("pointercancel", end);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", end);
    target.addEventListener("pointercancel", end);
  }
</script>

<svelte:window
  onkeydown={(event: KeyboardEvent) => {
    // A menu or dialog that closes on Escape marks the event as handled.
    if (event.key === "Escape" && !event.defaultPrevented) editor.selectedArtwork = null;
  }}
/>

<div class="relative" bind:clientWidth={width}>
  <div class="receipt-fit paper-shadow">
    <editor.template.component data={editor.data} color={editor.color} />
  </div>
  <svg
    bind:this={overlay}
    class="absolute inset-0 size-full"
    viewBox="{view.x} {view.y} {view.width} {view.height}"
    aria-hidden="true"
    onclick={(event) => {
      // A tap on the bare receipt deselects. A click, so a scroll that starts there does not.
      if (event.target === event.currentTarget) editor.selectedArtwork = null;
    }}
  >
    {#each KINDS as kind (kind)}
      {@const box = placedBox(kind)}
      {#if box}
        <rect
          {...box}
          fill="transparent"
          class="cursor-move"
          role="presentation"
          {@attach holdTouch}
          onpointerdown={(event) => {
            startDrag(event, kind, false);
          }}
        />
      {/if}
    {/each}
    {#if selection && handle}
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
        cx={handle.x}
        cy={handle.y}
        r={HANDLE_RADIUS * unit}
        fill="#fff"
        stroke="var(--color-accent)"
        stroke-width={2 * unit}
        pointer-events="none"
      />
      <!-- A larger, invisible hit area, so the handle is easy to grab with a finger. -->
      <circle
        cx={handle.x}
        cy={handle.y}
        r={20 * unit}
        fill="transparent"
        class="cursor-nwse-resize"
        role="presentation"
        {@attach holdTouch}
        onpointerdown={(event) => {
          startDrag(event, handle.kind, true);
        }}
      />
    {/if}
  </svg>
</div>
