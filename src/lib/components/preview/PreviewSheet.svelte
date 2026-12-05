<script lang="ts">
  import { Save, X } from "@lucide/svelte";
  import { Dialog } from "bits-ui";
  import { editor } from "$lib/editor/editor.svelte";
  import { t } from "$lib/i18n";
  import { app } from "../app.svelte";
  import DownloadMenu from "../DownloadMenu.svelte";
  import SaveStatus from "../SaveStatus.svelte";
  import EditablePreview from "./EditablePreview.svelte";
  import MoveHint from "./MoveHint.svelte";

  /** HP: the preview opens in a bottom sheet with the save and download buttons (U19). */
</script>

<Dialog.Root
  bind:open={app.previewOpen}
  onOpenChange={(open) => {
    if (!open) editor.selectedArtwork = null;
  }}
>
  <Dialog.Portal>
    <Dialog.Overlay class="scrim motion-fade" />
    <!-- data-preview-sheet: slides away while an alert dialog is open (app.css). -->
    <Dialog.Content
      data-preview-sheet
      class="fixed inset-x-0 bottom-0 z-40 motion-sheet rounded-t-2xl bg-bg pt-3 outline-none"
    >
      <div class="flex items-center gap-2 px-4 pb-2">
        <Dialog.Title class="text-[15px] font-bold">{t.ui.toolbar.preview}</Dialog.Title>
        <SaveStatus class="text-[11.5px]" />
        <Dialog.Close class="ml-auto btn-icon text-muted" aria-label={t.ui.close}>
          <X class="size-5" aria-hidden="true" />
        </Dialog.Close>
      </div>
      <div class="mx-3 rounded-2xl bg-well px-3 pt-6 pb-3">
        <EditablePreview />
        <MoveHint class="pt-4 leading-snug" />
      </div>
      <div class="flex items-center gap-2 p-3">
        <button type="button" class="btn-quiet h-11 flex-1" onclick={() => app.save()}>
          <Save class="size-[18px]" aria-hidden="true" />{t.ui.toolbar.save}
        </button>
        <DownloadMenu class="h-11 flex-1" iconClass="size-[18px]" />
      </div>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
