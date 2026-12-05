<script lang="ts">
  import { Plus } from "@lucide/svelte";
  import { Tabs } from "bits-ui";
  import { app } from "$lib/components/app.svelte";
  import DownloadMenu from "$lib/components/DownloadMenu.svelte";
  import ReceiptForm from "$lib/components/form/ReceiptForm.svelte";
  import { phone } from "$lib/components/media.svelte";
  import HistoryPanel from "$lib/components/history/HistoryPanel.svelte";
  import LookPanel from "$lib/components/look/LookPanel.svelte";
  import FlowDialogs from "$lib/components/overlay/FlowDialogs.svelte";
  import Toaster from "$lib/components/overlay/Toaster.svelte";
  import EditablePreview from "$lib/components/preview/EditablePreview.svelte";
  import MoveHint from "$lib/components/preview/MoveHint.svelte";
  import PreviewSheet from "$lib/components/preview/PreviewSheet.svelte";
  import SaveButton from "$lib/components/SaveButton.svelte";
  import SaveStatus from "$lib/components/SaveStatus.svelte";
  import ScrollArea from "$lib/components/ScrollArea.svelte";
  import SectionTabs from "$lib/components/SectionTabs.svelte";
  import { editor } from "$lib/editor/editor.svelte";
  import { t } from "$lib/i18n";

  const logo = `${import.meta.env.BASE_URL}logo.svg`;
  const toolbar = t.ui.toolbar;

  /** Width over height of the receipt, so the PC preview can fit the window's height. */
  const receiptRatio = $derived(editor.template.view.width / editor.template.view.height);

  /** The panel fades in on a tab switch, not on the first paint. */
  let switched = $state(false);
  const panel = $derived(["min-h-0 flex-1", switched && "animate-panel-in"]);

  // The HP sheet has no place in the PC layout.
  $effect(() => {
    if (!phone.current) app.previewOpen = false;
  });
</script>

<!-- Pinned to the viewport rather than sized with h-dvh: an installed Android app can resolve
     dvh before its window settles on launch, leaving the bottom bar below the screen. -->
<Tabs.Root
  bind:value={app.tab}
  onValueChange={() => {
    editor.selectedArtwork = null;
    switched = true;
  }}
  class="fixed inset-0 flex flex-col overflow-hidden"
>
  <header
    class="flex h-14 shrink-0 items-center gap-4 pr-4 pl-5 hp:h-auto hp:flex-wrap hp:gap-x-2 hp:gap-y-0 hp:px-4"
  >
    <div class="flex w-[360px] items-center gap-4 hp:contents narrow:w-auto">
      <div class="flex items-center gap-2 hp:h-12">
        <img src={logo} alt="" class="size-7 rounded-[22%]" />
        <span class="text-[17px] font-bold tracking-tight">{t.ui.appName}</span>
      </div>
      <SectionTabs />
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
        <SaveButton topBar />
        <DownloadMenu chevron />
      {/if}
    </div>
  </header>

  <div class="flex min-h-0 flex-1">
    <aside class="flex w-[400px] shrink-0 flex-col hp:w-full">
      <Tabs.Content value="form" class={panel}>
        <ScrollArea><ReceiptForm /></ScrollArea>
      </Tabs.Content>
      <Tabs.Content value="look" class={panel}><LookPanel /></Tabs.Content>
      <Tabs.Content value="history" class={panel}><HistoryPanel /></Tabs.Content>
    </aside>

    {#if !phone.current}
      <main class="mr-3 mb-3 flex min-w-0 flex-1 flex-col rounded-2xl bg-well">
        <!-- A size container, so the receipt also shrinks to fit a short window. -->
        <div
          class="[container-type:size] flex min-h-0 flex-1 items-center justify-center px-10 py-6 narrow:px-6"
        >
          <div style:width="min(100%, 860px, {receiptRatio} * 100cqh)">
            <EditablePreview />
          </div>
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
        <span class="receipt-fit block w-[60px] shrink-0" aria-hidden="true">
          <editor.template.component data={editor.data} color={editor.color} />
        </span>
        <span class="text-[13px] font-semibold">{toolbar.preview}</span>
      </button>
      <SaveButton class="h-11 px-3" iconClass="size-[18px]" />
      <DownloadMenu class="h-11 px-4" iconClass="size-[18px]" />
    </div>
    <PreviewSheet />
  {/if}
</Tabs.Root>

<FlowDialogs />
<Toaster />
