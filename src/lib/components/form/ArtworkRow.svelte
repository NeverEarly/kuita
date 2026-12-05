<script lang="ts">
  import { Pen, Signature, Stamp, Trash, Upload } from "@lucide/svelte";
  import { ARTWORK_MAX_SIZE } from "$lib/artwork/limits";
  import { editor } from "$lib/editor/editor.svelte";
  import { t, type ArtworkKind } from "$lib/i18n";
  import ArtworkLayer from "$lib/templates/ArtworkLayer.svelte";
  import { NO_OFFSET } from "$lib/templates";
  import MenuEntry from "../overlay/MenuEntry.svelte";
  import ResponsiveMenu from "../overlay/ResponsiveMenu.svelte";

  interface Props {
    kind: ArtworkKind;
    /** Opens the draw pad; only signatures can be drawn (K5). */
    onDraw?: () => void;
    onUpload: () => void;
  }

  let { kind, onDraw, onUpload }: Props = $props();

  const text = t.ui.artwork;
  const label = $derived(t.ui.fields[kind]);
  const noun = $derived(text.nouns[kind]);
  const artwork = $derived(editor[kind]);
  const KindIcon = $derived(kind === "signature" ? Signature : Stamp);
  /** Margin around the largest new artwork, as a share of its size on each side. */
  const THUMB_MARGIN = { x: 0.08, y: 0.03 };
  // Fixed thumbnail window, so the thumbnail also shows how big the artwork is.
  const thumbView = $derived.by(() => {
    const { width, height } = ARTWORK_MAX_SIZE[kind];
    const w = width * (1 + 2 * THUMB_MARGIN.x);
    const h = height * (1 + 2 * THUMB_MARGIN.y);
    return `${-w / 2} ${-h / 2} ${w} ${h}`;
  });
</script>

<div class="flex items-center gap-2 px-2 py-1.5">
  {#if artwork}
    <span
      class="flex h-9 w-12 shrink-0 items-center justify-center rounded-md border border-line bg-field px-1"
    >
      <svg viewBox={thumbView} class="h-8 w-full" aria-hidden="true">
        <ArtworkLayer {artwork} placement={NO_OFFSET} cx={0} cy={0} />
      </svg>
    </span>
  {:else}
    <span class="flex h-9 w-12 shrink-0 items-center justify-center rounded-md bg-well text-subtle">
      <KindIcon class="size-4" aria-hidden="true" />
    </span>
  {/if}

  <div class="min-w-0 flex-1">
    <p class="truncate text-[13px] font-semibold">{label}</p>
    <p class="truncate text-[11.5px] text-muted">{artwork ? text.placed : t.ui.optional}</p>
  </div>

  <div class="flex shrink-0 items-center gap-1.5">
    {#if !artwork}
      {#if onDraw}
        <button type="button" class="btn-row" onclick={onDraw}>
          <Pen class="size-3.5" aria-hidden="true" />{text.draw}
        </button>
      {/if}
      <button type="button" class="btn-row" onclick={onUpload}>
        <Upload class="size-3.5" aria-hidden="true" />{text.upload}
      </button>
    {:else}
      {#if onDraw}
        <ResponsiveMenu title={text.replaceLabel(noun)}>
          {#snippet trigger(props: Record<string, unknown>)}
            {@render replaceButton(props)}
          {/snippet}
          <MenuEntry icon={Pen} label={text.draw} hint={text.drawHint} onSelect={onDraw} />
          <MenuEntry icon={Upload} label={text.upload} hint={text.uploadHint} onSelect={onUpload} />
        </ResponsiveMenu>
      {:else}
        {@render replaceButton({ onclick: onUpload })}
      {/if}
      <button
        type="button"
        class="btn-icon hover:bg-danger-soft hover:text-danger"
        aria-label={text.removeLabel(noun)}
        title={text.removeLabel(noun)}
        onclick={() => {
          editor.setArtwork(kind, null);
        }}
      >
        <Trash class="size-4" aria-hidden="true" />
      </button>
    {/if}
  </div>
</div>

{#snippet replaceButton(props: Record<string, unknown>)}
  <button {...props} type="button" class="btn-row" aria-label={text.replaceLabel(noun)}>
    {text.replace}
  </button>
{/snippet}
