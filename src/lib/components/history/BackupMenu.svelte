<script lang="ts">
  import { Archive, Download, Upload } from "@lucide/svelte";
  import { todayIso } from "$lib/editor/dates";
  import { editor } from "$lib/editor/editor.svelte";
  import type { MergeResult } from "$lib/export/backup-file";
  import { reminder } from "$lib/export/reminder.svelte";
  import { t } from "$lib/i18n";
  import { app } from "../app.svelte";
  import AppDialog from "../overlay/AppDialog.svelte";
  import MenuEntry from "../overlay/MenuEntry.svelte";
  import ResponsiveMenu from "../overlay/ResponsiveMenu.svelte";

  const text = t.ui.backup;

  let fileInput = $state<HTMLInputElement>();
  let result = $state.raw<MergeResult | null>(null);
  let resultOpen = $state(false);
  let failedOpen = $state(false);

  const empty = $derived(editor.history.length === 0);
  const stats = $derived(
    result
      ? [
          { count: result.added.size, label: text.added },
          { count: result.replaced.size, label: text.updated },
          { count: result.skipped, label: text.skipped },
        ]
      : [],
  );
  const lastExport = $derived(
    reminder.lastExportAt === null ? null : todayIso(new Date(reminder.lastExportAt)),
  );

  function pickFile(): void {
    fileInput?.click();
  }

  async function importFile(event: Event & { currentTarget: HTMLInputElement }): Promise<void> {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // Cleared so picking the same file again still fires a change.
    input.value = "";
    if (!file) return;
    result = await app.importBackup(file);
    if (result) resultOpen = true;
    else failedOpen = true;
  }
</script>

<!-- Export and import share one menu beside the search (approved Riwayat variant A). -->
<ResponsiveMenu title={text.title}>
  {#snippet trigger(props)}
    <button
      {...props}
      type="button"
      class="btn-quiet relative w-9 shrink-0 px-0 pc:size-8"
      title={text.buttonHint}
      aria-label={text.title}
    >
      <Archive class="size-4" aria-hidden="true" />
      {#if reminder.due}
        <!-- Stays until the next export, even after "Nanti". -->
        <span class="absolute -top-1 -right-1 size-2.5 rounded-full border-2 border-bg bg-accent"
        ></span>
      {/if}
    </button>
  {/snippet}
  <p class="px-2.5 pt-0.5 pb-1.5 text-xs text-muted">
    {#if empty}
      {text.nothingToExport}
    {:else if reminder.due}
      <b class="text-ink">{text.count(reminder.newSinceExport)}</b>
      {text.notExported}
    {:else if lastExport}
      {text.lastExport(t.formatShortDate(lastExport))}
    {:else}
      {text.neverExported}
    {/if}
  </p>
  <MenuEntry
    icon={Download}
    label={text.export.label}
    hint={text.export.hint}
    emphasis={reminder.due}
    disabled={empty}
    onSelect={() => {
      app.exportBackup();
    }}
  />
  <MenuEntry icon={Upload} label={text.import.label} hint={text.import.hint} onSelect={pickFile} />
</ResponsiveMenu>

<input
  bind:this={fileInput}
  type="file"
  accept="application/json,.json"
  hidden
  onchange={importFile}
/>

<AppDialog bind:open={resultOpen} title={text.importDone}>
  <ul class="grid grid-cols-3 gap-2">
    {#each stats as { count, label } (label)}
      <li class="flex flex-col rounded-lg bg-well px-3 py-2.5">
        <b class="text-xl font-bold text-ink tabular-nums">{count}</b>
        <span class="text-xs">{label}</span>
      </li>
    {/each}
  </ul>
  <p class="mt-3">{text.importNote}</p>
  {#if result?.numberClashes}
    <p class="mt-2 text-ink">{text.numberClashes(result.numberClashes)}</p>
  {/if}
  {#snippet actions()}
    <button type="button" class="btn-main" onclick={() => (resultOpen = false)}>
      {t.ui.close}
    </button>
  {/snippet}
</AppDialog>

<AppDialog bind:open={failedOpen} title={text.importFailed}>
  <p>{text.importFailedBody}</p>
  {#snippet actions()}
    <button type="button" class="btn-main" onclick={() => (failedOpen = false)}>
      {t.ui.close}
    </button>
  {/snippet}
</AppDialog>
