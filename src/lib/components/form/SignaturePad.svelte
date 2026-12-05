<script lang="ts">
  import { Check, Eraser, Undo2, X } from "@lucide/svelte";
  import { Dialog } from "bits-ui";
  import { untrack } from "svelte";
  import {
    strokesToArtwork,
    traceStroke,
    type Stroke,
    type StrokePoint,
  } from "$lib/artwork/strokes";
  import { editor } from "$lib/editor/editor.svelte";
  import { t } from "$lib/i18n";

  /** Full-screen draw pad with undo and clear (U9). */
  let { open = $bindable() }: { open: boolean } = $props();

  const text = t.ui.drawPad;
  const INK = "#111";
  const LINE_WIDTH = 3;

  let canvas = $state<HTMLCanvasElement>();
  let width = $state(0);
  let height = $state(0);
  let strokes = $state.raw<Stroke[]>([]);
  let current: StrokePoint[] | null = null;
  /** Only the pointer that began the stroke draws; a second finger or palm is ignored. */
  let pointerId = -1;

  $effect(() => {
    if (open) return;
    strokes = [];
    // Closing mid-stroke removes the canvas before any pointerup arrives.
    current = null;
  });

  let ratio = 1;

  // Size the bitmap to the pad at device resolution.
  $effect(() => {
    if (!canvas || !width || !height) return;
    ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    untrack(paint);
  });

  $effect(paint);

  function paint(): void {
    const context = canvas?.getContext("2d");
    if (!context) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.lineWidth = LINE_WIDTH;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = INK;
    for (const stroke of strokes) {
      context.beginPath();
      traceStroke(stroke, {
        moveTo: ([x, y]) => {
          context.moveTo(x, y);
        },
        quadTo: ([cx, cy], [x, y]) => {
          context.quadraticCurveTo(cx, cy, x, y);
        },
        lineTo: ([x, y]) => {
          context.lineTo(x, y);
        },
      });
      context.stroke();
    }
  }

  function point(event: PointerEvent): StrokePoint {
    const rect = (event.currentTarget as HTMLCanvasElement).getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  }

  function start(event: PointerEvent & { currentTarget: HTMLCanvasElement }): void {
    if (current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerId = event.pointerId;
    current = [point(event)];
    strokes = [...strokes, current];
  }

  function move(event: PointerEvent): void {
    if (!current || event.pointerId !== pointerId) return;
    // No button held means the release was missed; end the stroke instead of drawing.
    if (event.buttons === 0) {
      current = null;
      return;
    }
    current.push(point(event));
    strokes = [...strokes.slice(0, -1), current];
  }

  function end(event: PointerEvent): void {
    if (event.pointerId === pointerId) current = null;
  }

  function use(): void {
    editor.setArtwork("signature", strokesToArtwork(strokes));
    open = false;
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Portal>
    <Dialog.Content class="fixed inset-0 z-40 flex motion-page flex-col bg-bg outline-none">
      <div class="flex h-14 shrink-0 items-center gap-2 border-b border-line px-4 hp:h-12 hp:px-3">
        <Dialog.Close class="btn-icon text-muted" aria-label={t.ui.close}>
          <X class="size-5" aria-hidden="true" />
        </Dialog.Close>
        <Dialog.Title class="text-[15px] font-bold">{text.title}</Dialog.Title>
        <span class="flex-1"></span>
        <button
          type="button"
          class="btn-ghost h-8 px-2.5"
          title={text.undo}
          disabled={!strokes.length}
          onclick={() => (strokes = strokes.slice(0, -1))}
        >
          <Undo2 class="size-4" aria-hidden="true" /><span class="hp:hidden">{text.undo}</span>
        </button>
        <button
          type="button"
          class="btn-ghost h-8 px-2.5"
          title={text.clearAll}
          disabled={!strokes.length}
          onclick={() => (strokes = [])}
        >
          <Eraser class="size-4" aria-hidden="true" /><span class="hp:hidden">{text.clear}</span>
        </button>
      </div>
      <div
        class="relative m-4 min-h-0 flex-1 rounded-2xl border border-line bg-field hp:m-3"
        bind:clientWidth={width}
        bind:clientHeight={height}
      >
        <canvas
          bind:this={canvas}
          class="absolute inset-0 size-full touch-none"
          onpointerdown={start}
          onpointermove={move}
          onpointerup={end}
          onpointercancel={end}
        ></canvas>
        <div
          class="pointer-events-none absolute inset-x-[8%] bottom-[30%] border-t-2 border-line-strong"
        ></div>
        {#if !strokes.length}
          <p
            class="pointer-events-none absolute inset-x-0 bottom-[30%] pb-3 text-center text-sm text-subtle"
          >
            {text.guide}
          </p>
        {/if}
      </div>
      <div class="flex shrink-0 justify-end gap-2 px-4 pb-4 hp:px-3">
        <Dialog.Close class="btn-quiet hp:h-11 hp:flex-1">{t.ui.cancel}</Dialog.Close>
        <button
          type="button"
          class="btn-main hp:h-11 hp:flex-1"
          disabled={!strokes.length}
          onclick={use}
        >
          <Check class="size-4" aria-hidden="true" />{text.use}
        </button>
      </div>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
