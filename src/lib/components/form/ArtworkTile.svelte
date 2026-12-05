<script lang="ts">
  import { Pen, Upload } from "@lucide/svelte";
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
  // Fixed thumbnail window, so the thumbnail also shows how big the artwork is.
  const thumbView = $derived(kind === "signature" ? "-145 -75 290 150" : "-100 -95 200 190");
</script>

{#if !artwork}
  <div class="label flex items-baseline justify-between">
    {label}<span class="text-[11.5px] font-normal text-subtle">{t.ui.optional}</span>
  </div>
  <div
    class="flex h-[104px] flex-col items-center justify-center gap-2 rounded-lg border border-line bg-field hp:h-[96px]"
  >
    <span class="text-xs text-muted">{text.none}</span>
    <div class="flex gap-1.5">
      {#if onDraw}
        <button type="button" class="btn-mini" onclick={onDraw}>
          <Pen class="size-3.5" aria-hidden="true" />{text.draw}
        </button>
      {/if}
      <button type="button" class="btn-mini" onclick={onUpload}>
        <Upload class="size-3.5" aria-hidden="true" />{text.upload}
      </button>
    </div>
  </div>
{:else}
  <div class="label flex items-baseline justify-between">
    {label}
    <span class="flex gap-2.5 text-[11.5px]">
      {#if onDraw}
        <ResponsiveMenu title={text.replaceLabel(noun)}>
          {#snippet trigger(props)}
            <button {...props} type="button" class="link" aria-label={text.replaceLabel(noun)}>
              {text.replace}
            </button>
          {/snippet}
          <MenuEntry icon={Pen} label={text.draw} hint={text.drawHint} onSelect={onDraw} />
          <MenuEntry icon={Upload} label={text.upload} hint={text.uploadHint} onSelect={onUpload} />
        </ResponsiveMenu>
      {:else}
        <button type="button" class="link" aria-label={text.replaceLabel(noun)} onclick={onUpload}>
          {text.replace}
        </button>
      {/if}
      <button
        type="button"
        class="font-semibold text-muted outline-none hover:text-danger hover:underline focus-visible:underline"
        aria-label={text.removeLabel(noun)}
        onclick={() => {
          editor.setArtwork(kind, null);
        }}
      >
        {text.remove}
      </button>
    </span>
  </div>
  <div
    class="flex h-[104px] items-center justify-center rounded-lg border border-line bg-field px-3 hp:h-[96px]"
  >
    <svg viewBox={thumbView} class="h-[80px] w-full" aria-hidden="true">
      <ArtworkLayer {artwork} placement={NO_OFFSET} cx={0} cy={0} />
    </svg>
  </div>
{/if}
