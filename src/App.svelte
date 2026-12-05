<script lang="ts">
  import { Plus, Save } from "@lucide/svelte";
  import { Tabs } from "bits-ui";
  import { app, type Tab } from "$lib/components/app.svelte";
  import DownloadMenu from "$lib/components/DownloadMenu.svelte";
  import ReceiptForm from "$lib/components/form/ReceiptForm.svelte";
  import { phone } from "$lib/components/media.svelte";
  import HistoryPanel from "$lib/components/history/HistoryPanel.svelte";
  import FlowDialogs from "$lib/components/overlay/FlowDialogs.svelte";
  import Toaster from "$lib/components/overlay/Toaster.svelte";
  import EditablePreview from "$lib/components/preview/EditablePreview.svelte";
  import MoveHint from "$lib/components/preview/MoveHint.svelte";
  import PreviewSheet from "$lib/components/preview/PreviewSheet.svelte";
  import SaveStatus from "$lib/components/SaveStatus.svelte";
  import ScrollArea from "$lib/components/ScrollArea.svelte";
  import { editor } from "$lib/editor/editor.svelte";
  import { t } from "$lib/i18n";

  const TABS: readonly Tab[] = ["form", "look", "history"];
  const logo = `${import.meta.env.BASE_URL}logo.svg`;
  const toolbar = t.ui.toolbar;

  // The HP sheet has no place in the PC layout.
  $effect(() => {
    if (!phone.current) app.previewOpen = false;
  });
</script>

<Tabs.Root
  bind:value={app.tab}
  onValueChange={() => (editor.selectedArtwork = null)}
  class="flex h-dvh flex-col overflow-hidden"
>
  <header
    class="flex h-14 shrink-0 items-center gap-4 pr-4 pl-5 hp:h-auto hp:flex-wrap hp:gap-x-2 hp:gap-y-0 hp:px-4"
  >
    <div class="flex w-[360px] items-center gap-4 hp:contents narrow:w-auto">
      <div class="flex items-center gap-2 hp:h-12">
        <img src={logo} alt="" class="size-7 rounded-[22%]" />
        <span class="text-[17px] font-bold tracking-tight">{t.ui.appName}</span>
      </div>
      <Tabs.List
        class="flex gap-1 rounded-lg bg-tab p-1 hp:order-last hp:mb-2 hp:w-full"
        aria-label={t.ui.sectionsLabel}
      >
        {#each TABS as tab (tab)}
          <Tabs.Trigger value={tab} class="tab hp:flex-1">{t.ui.tabs[tab]}</Tabs.Trigger>
        {/each}
      </Tabs.List>
    </div>
    <div class="ml-auto flex items-center gap-2">
      <SaveStatus class="mr-2 text-xs hp:mr-1 hp:text-[11.5px]" />
      <button
        type="button"
        class="btn-quiet hp:h-8 hp:px-2.5 hp:text-[13px]"
        title={toolbar.newReceiptHint}
        onclick={() => {
          app.newReceipt();
        }}
      >
        <Plus class="size-4" aria-hidden="true" /><span class="narrow:sr-only">
          {toolbar.newReceipt}
        </span>
      </button>
      {#if !phone.current}
        <button type="button" class="btn-quiet" title={toolbar.saveHint} onclick={() => app.save()}>
          <Save class="size-4" aria-hidden="true" /><span class="narrow:sr-only">
            {toolbar.save}
          </span>
        </button>
        <DownloadMenu chevron />
      {/if}
    </div>
  </header>

  <div class="flex min-h-0 flex-1">
    <aside class="flex w-[400px] shrink-0 flex-col hp:w-full">
      <Tabs.Content value="form" class="min-h-0 flex-1">
        <ScrollArea><ReceiptForm /></ScrollArea>
      </Tabs.Content>
      <!-- Tampilan is filled in the next stage. -->
      <Tabs.Content value="look" class="min-h-0 flex-1" />
      <Tabs.Content value="history" class="min-h-0 flex-1"><HistoryPanel /></Tabs.Content>
    </aside>

    {#if !phone.current}
      <main class="mr-3 mb-3 flex min-w-0 flex-1 flex-col rounded-2xl bg-well">
        <div class="flex min-h-0 flex-1 items-center justify-center px-10 narrow:px-6">
          <div class="w-full max-w-[860px]"><EditablePreview /></div>
        </div>
        <MoveHint class="shrink-0 px-6 pb-3" />
      </main>
    {/if}
  </div>

  {#if phone.current}
    <div class="flex shrink-0 items-center gap-2 border-t border-line bg-bg px-3 pt-2.5 pb-3">
      <button
        type="button"
        class="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-well pr-3 pl-1.5 text-left outline-none hover:border-line-strong focus-visible:ring-3 focus-visible:ring-accent/40"
        onclick={() => (app.previewOpen = true)}
      >
        <span class="block w-[60px] shrink-0 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full">
          <editor.template.component data={editor.data} color={editor.color} />
        </span>
        <span class="text-[13px] font-semibold">{toolbar.preview}</span>
      </button>
      <button type="button" class="btn-quiet h-11 px-3" onclick={() => app.save()}>
        <Save class="size-[18px]" aria-hidden="true" />{toolbar.save}
      </button>
      <DownloadMenu class="h-11 px-4" iconClass="size-[18px]" />
    </div>
    <PreviewSheet />
  {/if}
</Tabs.Root>

<FlowDialogs />
<Toaster />
