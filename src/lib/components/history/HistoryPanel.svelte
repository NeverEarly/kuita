<script lang="ts">
  import { Archive, RotateCcwClock, Lock, Search, Trash } from "@lucide/svelte";
  import { tick, type Component } from "svelte";
  import { editor, type SavedReceipt } from "$lib/editor/editor.svelte";
  import { matchesQuery } from "$lib/editor/history-search";
  import type { ExportFormat } from "$lib/export/download-receipt";
  import { reminder } from "$lib/export/reminder.svelte";
  import { t } from "$lib/i18n";
  import { app } from "../app.svelte";
  import { collapse } from "../motion";
  import AppDialog from "../overlay/AppDialog.svelte";
  import ScrollArea from "../ScrollArea.svelte";
  import BackupMenu from "./BackupMenu.svelte";
  import HistoryRow from "./HistoryRow.svelte";

  interface MonthGroup {
    /** Stable while rows of the group are deleted, so the rest can close up. */
    key: string;
    month: string;
    entries: SavedReceipt[];
  }

  const text = t.ui.history;

  let query = $state("");
  let deleting = $state.raw<SavedReceipt | null>(null);
  let deleteOpen = $state(false);
  /** The receipt to delete is open in the form with unsaved edits, which the delete throws away. */
  let deleteDiscards = $state(false);

  /** Only a deleted row closes up; rows a search hides just go. */
  let removedId = $state<string | null>(null);

  /** Newest first (U15), with a heading whenever the month changes. */
  const groups = $derived.by(() => {
    const result: MonthGroup[] = [];
    for (const entry of editor.history) {
      if (!matchesQuery(entry, query)) continue;
      const month = entry.date.slice(0, 7);
      const last = result.at(-1);
      if (last?.month !== month) {
        // A month can come back further down (the list follows save order), so a group is
        // keyed by its first row; a row being deleted hands the key on to the next one.
        result.push({ key: entry.id, month, entries: [entry] });
        continue;
      }
      last.entries.push(entry);
      if (last.key === removedId) last.key = entry.id;
    }
    return result;
  });

  function askDelete(entry: SavedReceipt): void {
    deleting = entry;
    deleteDiscards = entry.id === editor.editingId && editor.dirty;
    deleteOpen = true;
  }

  async function confirmDelete(): Promise<void> {
    // A second click while the dialog closes must not delete again.
    if (!deleteOpen || !deleting) return;
    deleteOpen = false;
    const { id } = deleting;
    // The row must know it is collapsing before it leaves the list.
    removedId = id;
    await tick();
    app.deleteReceipt(id);
    // The outro has read its options by now; a later removal of this id is not a delete.
    await tick();
    removedId = null;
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
  <div class="flex shrink-0 flex-col gap-2 px-4 pt-1.5 pb-2 hp:pt-1">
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
        transition:collapse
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
      <div class="px-2 pb-4">
        {#if editor.history.length === 0}
          {@render emptyState(RotateCcwClock, text.emptyTitle, text.emptyBody)}
        {:else if groups.length === 0}
          {@render emptyState(Search, text.noMatchTitle, text.noMatchBody(query.trim()))}
        {:else}
          {#each groups as group, index (group.key)}
            <section
              out:collapse={{
                enabled: group.entries.length === 1 && group.entries[0]?.id === removedId,
              }}
            >
              <h3
                class={[
                  "px-2.5 pb-0.5 text-[11.5px] font-semibold text-subtle",
                  index ? "pt-2" : "pt-1",
                ]}
              >
                {t.formatMonth(group.month)}
              </h3>
              <ul>
                {#each group.entries as entry (entry.id)}
                  <HistoryRow
                    collapsing={entry.id === removedId}
                    {entry}
                    current={entry.id === editor.editingId}
                    onOpen={() => {
                      app.openReceipt(entry.id);
                    }}
                    onDownload={(format: ExportFormat) => {
                      void app.downloadSaved(entry, format);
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
  {#if deleteDiscards}
    <p class="mt-2 font-semibold text-ink">{text.deleteDiscards}</p>
  {/if}
  {#snippet actions()}
    <button type="button" class="btn-quiet" onclick={() => (deleteOpen = false)}>
      {t.ui.cancel}
    </button>
    <button type="button" class="btn-danger" onclick={confirmDelete}>
      <Trash class="size-4" aria-hidden="true" />{text.delete}
    </button>
  {/snippet}
</AppDialog>
