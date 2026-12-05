<script lang="ts">
  import { FileText, Image } from "@lucide/svelte";
  import type { ExportFormat } from "$lib/export/download-receipt";
  import { t } from "$lib/i18n";
  import MenuEntry from "./overlay/MenuEntry.svelte";

  let { onPick }: { onPick: (format: ExportFormat) => void } = $props();

  const menu = t.ui.downloadMenu;
</script>

<!-- The two file types of an Unduh menu (K6); same entries in the form and in Riwayat. -->
<MenuEntry
  icon={Image}
  label={menu.png.label}
  hint={menu.png.hint}
  onSelect={() => {
    onPick("png");
  }}
/>
<MenuEntry
  icon={FileText}
  label={menu.pdf.label}
  hint={menu.pdf.hint}
  onSelect={() => {
    onPick("pdf");
  }}
/>
