<script lang="ts">
  import { Ellipsis, Trash } from "@lucide/svelte";
  import type { SavedReceipt } from "$lib/editor/editor.svelte";
  import { t } from "$lib/i18n";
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
    onDelete: () => void;
  }

  let { entry, current, collapsing = false, onOpen, onDelete }: Props = $props();

  const text = t.ui.history;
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
          class="shrink-0 text-sm font-semibold tabular-nums pc:group-hover:invisible pc:group-has-focus-visible:invisible"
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
      <MenuEntry icon={Trash} label={text.delete} danger onSelect={onDelete} />
    </ResponsiveMenu>
  {:else}
    <span
      class={[
        "absolute inset-y-0 right-0 hidden items-center gap-0.5 rounded-r-lg pr-1.5 pl-1 group-hover:flex group-has-focus-visible:flex",
        current ? "bg-accent-soft" : "bg-well",
      ]}
    >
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
