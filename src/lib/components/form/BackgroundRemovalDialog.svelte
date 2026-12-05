<script lang="ts">
  import { Check, CircleAlert } from "@lucide/svelte";
  import { borderColour, removeBackground, visibleBounds } from "$lib/artwork/background";
  import { ARTWORK_MAX_SIZE } from "$lib/artwork/limits";
  import { editor } from "$lib/editor/editor.svelte";
  import { t, type ArtworkKind } from "$lib/i18n";
  import AppDialog from "../overlay/AppDialog.svelte";
  import { toasts } from "../overlay/toasts.svelte";

  interface Props {
    open: boolean;
    kind: ArtworkKind;
    image: HTMLImageElement | null;
  }

  /** Makes an uploaded image's background transparent, with a sensitivity slider (U11). */
  let { open = $bindable(), kind, image }: Props = $props();

  const text = t.ui.backgroundRemoval;
  /** Longest side of the working copy, in pixels; keeps the slider responsive. */
  const WORK_SIZE = 640;
  const DEFAULT_SENSITIVITY = 40;

  let before = $state<HTMLCanvasElement>();
  let after = $state<HTMLCanvasElement>();
  let sensitivity = $state(DEFAULT_SENSITIVITY);
  const noun = $derived(t.ui.artwork.nouns[kind]);

  /** Scaled copy of the upload plus its sampled background colour. */
  const source = $derived.by(() => {
    if (!image) return null;
    const scale = Math.min(1, WORK_SIZE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    return { canvas, pixels, background: borderColour(pixels) };
  });

  let result: ImageData | null = null;

  $effect(() => {
    if (open) sensitivity = DEFAULT_SENSITIVITY;
  });

  $effect(() => {
    if (!source || !before) return;
    before.width = source.canvas.width;
    before.height = source.canvas.height;
    before.getContext("2d")?.drawImage(source.canvas, 0, 0);
  });

  $effect(() => {
    const context = after?.getContext("2d");
    if (!source || !after || !context) return;
    after.width = source.canvas.width;
    after.height = source.canvas.height;
    result = context.createImageData(after.width, after.height);
    removeBackground(source.pixels, source.background, sensitivity, result);
    context.putImageData(result, 0, 0);
  });

  function use(): void {
    const bounds = result && visibleBounds(result);
    if (!after || !bounds) {
      toasts.show(text.nothingLeft(noun), CircleAlert);
      return;
    }
    const trimmed = document.createElement("canvas");
    trimmed.width = bounds.width;
    trimmed.height = bounds.height;
    trimmed
      .getContext("2d")
      ?.drawImage(
        after,
        bounds.x,
        bounds.y,
        bounds.width,
        bounds.height,
        0,
        0,
        bounds.width,
        bounds.height,
      );
    const max = ARTWORK_MAX_SIZE[kind];
    const scale = Math.min(max.width / bounds.width, max.height / bounds.height);
    editor.setArtwork(kind, {
      kind: "image",
      src: trimmed.toDataURL("image/png"),
      width: bounds.width * scale,
      height: bounds.height * scale,
    });
    open = false;
  }
</script>

<AppDialog bind:open title={text.title} wide>
  <p>{text.intro(noun)}</p>
  <div class="mt-3 grid grid-cols-2 gap-3">
    {@render figure(text.before, (canvas) => {
      before = canvas;
    })}
    {@render figure(text.after, (canvas) => {
      after = canvas;
    })}
  </div>
  <div class="mt-4 flex items-center gap-3">
    <label for="sensitivity" class="text-[13px] font-semibold text-ink">{text.sensitivity}</label>
    <input
      type="range"
      id="sensitivity"
      min="0"
      max="100"
      bind:value={sensitivity}
      class="flex-1 accent-accent"
    />
    <output
      for="sensitivity"
      class="w-8 text-right text-[13px] font-semibold text-ink tabular-nums"
    >
      {sensitivity}
    </output>
  </div>
  {#snippet actions()}
    <button type="button" class="btn-quiet" onclick={() => (open = false)}>{t.ui.cancel}</button>
    <button type="button" class="btn-main" data-autofocus onclick={use}>
      <Check class="size-4" aria-hidden="true" />{text.use}
    </button>
  {/snippet}
</AppDialog>

{#snippet figure(caption: string, attach: (canvas: HTMLCanvasElement) => void)}
  <figure class="flex flex-col gap-1.5">
    <figcaption class="text-xs font-semibold text-muted">{caption}</figcaption>
    <div
      class="flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-line bg-field p-2"
    >
      <canvas {@attach attach} class="max-h-full max-w-full"></canvas>
    </div>
  </figure>
{/snippet}
