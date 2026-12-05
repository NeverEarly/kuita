<script lang="ts">
  import { Archive, RotateCcwClock, Lock, Search, Trash } from "@lucide/svelte";
  import type { Component } from "svelte";
  import { editor, type SavedReceipt } from "$lib/editor/editor.svelte";
  import { matchesQuery } from "$lib/editor/history-search";
  import { reminder } from "$lib/export/reminder.svelte";
  import { t } from "$lib/i18n";
  import { app } from "../app.svelte";
  import AppDialog from "../overlay/AppDialog.svelte";
  import ScrollArea from "../ScrollArea.svelte";
  import BackupMenu from "./BackupMenu.svelte";
  import HistoryRow from "./HistoryRow.svelte";

  interface MonthGroup {
    month: string;
    entries: SavedReceipt[];
  }

  const text = t.ui.history;

  let query = $state("");
  let deleting = $state.raw<SavedReceipt | null>(null);
  let deleteOpen = $state(false);

  /** Newest first (U15), with a heading whenever the month changes. */
  const groups = $derived.by(() => {
    const result: MonthGroup[] = [];
    for (const entry of editor.history) {
      if (!matchesQuery(entry, query)) continue;
      const month = entry.date.slice(0, 7);
      const last = result.at(-1);
      if (last?.month === month) last.entries.push(entry);
      else result.push({ month, entries: [entry] });
    }
    return result;
  });

  function askDelete(entry: SavedReceipt): void {
    deleting = entry;
    deleteOpen = true;
  }
</script>

{#snippet emptyState(icon: Component, title: string, body: string)}
  {@const Icon = icon}
  <div class="flex flex-col items-center gap-1 px-6 py-12 text-center text-[13px] text-muted">
    <span class="mb-2 flex size-10 items-center justify-center rounded-full bg-well text-subtle">
      <Icon class="size-5" aria-hidden="true" />
    </span>
    <b class="text-sm font-semibold text-ink">{title}</b>{body}
  </div>
{/snippet}

<div class="flex h-full flex-col">
  <div class="flex shrink-0 flex-col gap-2 px-5 pt-2 pb-2 hp:px-4 hp:pt-1">
    <div class="flex gap-2">
      <label class="relative block min-w-0 flex-1">
        <span class="sr-only">{text.searchLabel}</span>
        <Search
          class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle"
          aria-hidden="true"
        />
        <input
          class="field pl-9"
          type="search"
          placeholder={text.searchPlaceholder}
          bind:value={query}
        />
      </label>
      <BackupMenu />
    </div>
    {#if reminder.bannerVisible}
      <div
        class="flex items-center gap-2.5 rounded-lg bg-accent-soft py-1.5 pr-1.5 pl-3 text-[13px] leading-snug"
      >
        <Archive class="size-4 shrink-0 text-accent-text" aria-hidden="true" />
        <p class="min-w-0 flex-1">
          <b>{t.ui.backup.count(reminder.newSinceExport)}</b>
          {t.ui.backup.notExported}
        </p>
        <button
          type="button"
          class="btn-mini border-accent bg-accent text-white hover:border-accent-hover hover:bg-accent-hover"
          onclick={() => {
            app.exportBackup();
          }}
        >
          {t.ui.backup.exportNow}
        </button>
        <button
          type="button"
          class="btn-mini border-transparent bg-transparent text-muted hover:bg-bg"
          onclick={() => {
            reminder.dismiss();
          }}
        >
          {t.ui.backup.later}
        </button>
      </div>
    {/if}
  </div>

  <div class="min-h-0 flex-1">
    <ScrollArea>
      <div class="px-3 pb-4 hp:px-2">
        {#if editor.history.length === 0}
          {@render emptyState(RotateCcwClock, text.emptyTitle, text.emptyBody)}
        {:else if groups.length === 0}
          {@render emptyState(Search, text.noMatchTitle, text.noMatchBody(query.trim()))}
        {:else}
          {#each groups as group, index (group.entries[0]?.id)}
            <section>
              <h3
                class={[
                  "px-2.5 pb-1 text-[11.5px] font-semibold text-subtle",
                  index ? "pt-3" : "pt-1",
                ]}
              >
                {t.formatMonth(group.month)}
              </h3>
              <ul>
                {#each group.entries as entry (entry.id)}
                  <HistoryRow
                    {entry}
                    current={entry.id === editor.editingId}
                    onOpen={() => {
                      app.openReceipt(entry.id);
                    }}
                    onDelete={() => {
                      askDelete(entry);
                    }}
                  />
                {/each}
              </ul>
            </section>
          {/each}
        {/if}
        <p class="mt-3 flex items-center gap-1.5 px-2 text-xs text-muted">
          <Lock class="size-3.5 shrink-0" aria-hidden="true" />{t.ui.privacy}
        </p>
      </div>
    </ScrollArea>
  </div>
</div>

<!-- U17: the app's own confirmation, never the browser's. -->
<AppDialog bind:open={deleteOpen} title={text.deleteTitle}>
  {#if deleting}
    <div class="rounded-lg border border-line px-3 py-2.5">
      <p class="flex items-baseline gap-3 text-sm font-semibold text-ink">
        <span class="min-w-0 flex-1 truncate">{deleting.from}</span>
        <span class="tabular-nums">{t.formatMoney(deleting.amount)}</span>
      </p>
      <p class="text-xs tabular-nums">{deleting.number}</p>
    </div>
  {/if}
  <p class="mt-3">{text.deleteBody}</p>
  {#snippet actions()}
    <button type="button" class="btn-quiet" onclick={() => (deleteOpen = false)}>
      {t.ui.cancel}
    </button>
    <button
      type="button"
      class="btn-danger"
      onclick={() => {
        deleteOpen = false;
        if (deleting) app.deleteReceipt(deleting.id);
      }}
    >
      <Trash class="size-4" aria-hidden="true" />{text.delete}
    </button>
  {/snippet}
</AppDialog>
