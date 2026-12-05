<script lang="ts">
  import { Download, Ellipsis, FileText, Image, Trash } from "@lucide/svelte";
  import { DropdownMenu } from "bits-ui";
  import type { SavedReceipt } from "$lib/editor/editor.svelte";
  import type { ExportFormat } from "$lib/export/download-receipt";
  import { t } from "$lib/i18n";
  import FormatEntries from "../FormatEntries.svelte";
  import { phone } from "../media.svelte";
  import { collapse } from "../motion";
  import MenuEntry from "../overlay/MenuEntry.svelte";
  import ResponsiveMenu from "../overlay/ResponsiveMenu.svelte";

  interface Props {
    entry: SavedReceipt;
    /** The receipt open in the form. */
    current: boolean;
    /** The row was just deleted and closes up as it leaves. */
    collapsing?: boolean;
    onOpen: () => void;
    onDownload: (format: ExportFormat) => void;
    onDelete: () => void;
  }

  let { entry, current, collapsing = false, onOpen, onDownload, onDelete }: Props = $props();

  const text = t.ui.history;
  const download = t.ui.downloadMenu;
  /** PC: the hover actions stay out while their format menu is open. */
  let formatsOpen = $state(false);
  const day = $derived(Number(entry.date.slice(8, 10)));
</script>

<!-- data-collapsing keeps `collapsing` read by the template, so the outro sees its new value. -->
<li
  out:collapse={{ enabled: collapsing }}
  data-collapsing={collapsing || undefined}
  class={["group relative rounded-lg", current ? "bg-accent-soft" : "hover:bg-well"]}
>
  <button
    type="button"
    class="flex w-full items-center gap-3 rounded-lg py-1.5 pr-2 pl-1 text-left outline-none focus-visible:ring-3 focus-visible:ring-accent/40 hp:pr-10"
    aria-current={current || undefined}
    onclick={onOpen}
  >
    <span class="flex w-9 shrink-0 flex-col items-center leading-none" aria-hidden="true">
      <span class={["text-[17px] font-semibold tabular-nums", current && "text-accent-text"]}>
        {day}
      </span>
      <span class={["mt-1 text-[11px]", current ? "text-accent-text" : "text-muted"]}>
        {t.weekdayShort(entry.date)}
      </span>
    </span>
    <span class="sr-only">{t.formatShortDate(entry.date)},</span>
    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
      <span class="flex items-baseline gap-3">
        <span class="min-w-0 flex-1 truncate text-sm font-semibold">{entry.from}</span>
        <!-- PC: the row actions take this spot on hover or keyboard focus. -->
        <span
          class={[
            "shrink-0 text-sm font-semibold tabular-nums pc:group-hover:invisible pc:group-has-focus-visible:invisible",
            formatsOpen && "invisible",
          ]}
        >
          {t.formatMoney(entry.amount)}
        </span>
      </span>
      <span class="flex items-baseline gap-2.5 text-xs text-muted">
        <span class={["shrink-0 tabular-nums", current && "font-semibold text-accent-text"]}>
          {entry.number}
        </span>
        <span class="min-w-0 truncate">{entry.purpose}</span>
      </span>
    </span>
    {#if current}<span class="sr-only">{text.openNow}</span>{/if}
  </button>

  {#if phone.current}
    <ResponsiveMenu title={entry.number}>
      {#snippet trigger(props)}
        <button
          {...props}
          type="button"
          class="absolute top-1/2 right-1 btn-icon -translate-y-1/2"
          aria-label={text.actionsLabel(entry.number)}
        >
          <Ellipsis class="size-4" aria-hidden="true" />
        </button>
      {/snippet}
      <MenuEntry
        icon={Image}
        label={download.asFormat(download.png.label)}
        onSelect={() => {
          onDownload("png");
        }}
      />
      <MenuEntry
        icon={FileText}
        label={download.asFormat(download.pdf.label)}
        onSelect={() => {
          onDownload("pdf");
        }}
      />
      <DropdownMenu.Separator class="mx-2.5 my-1 h-px bg-line" />
      <MenuEntry icon={Trash} label={text.delete} danger onSelect={onDelete} />
    </ResponsiveMenu>
  {:else}
    <span
      class={[
        "absolute inset-y-0 right-0 items-center gap-0.5 rounded-r-lg pr-1.5 pl-1 group-hover:flex group-has-focus-visible:flex",
        formatsOpen ? "flex" : "hidden",
        current ? "bg-accent-soft" : "bg-well",
      ]}
    >
      <ResponsiveMenu bind:open={formatsOpen} title={download.title}>
        {#snippet trigger(props)}
          <button
            {...props}
            type="button"
            class="btn-icon hover:bg-bg"
            title={t.ui.toolbar.download}
            aria-label={download.rowLabel(entry.number)}
          >
            <Download class="size-4" aria-hidden="true" />
          </button>
        {/snippet}
        <FormatEntries onPick={onDownload} />
      </ResponsiveMenu>
      <button
        type="button"
        class="btn-icon hover:bg-danger-soft hover:text-danger"
        title={text.delete}
        aria-label={text.deleteLabel(entry.number)}
        onclick={onDelete}
      >
        <Trash class="size-4" aria-hidden="true" />
      </button>
    </span>
  {/if}
</li>
