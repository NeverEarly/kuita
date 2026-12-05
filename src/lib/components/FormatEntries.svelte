<script lang="ts">
  import { FileText, Image } from "@lucide/svelte";
  import type { ExportFormat } from "$lib/export/download-receipt";
  import { t } from "$lib/i18n";
  import MenuEntry from "./overlay/MenuEntry.svelte";

  interface Props {
    onPick: (format: ExportFormat) => void;
    /** Wraps the format name, for a menu where downloading is one action of several. */
    label?: (format: string) => string;
    hints?: boolean;
  }

  let { onPick, label = (format) => format, hints = true }: Props = $props();

  const menu = t.ui.downloadMenu;
  const FORMATS = [
    { format: "png", icon: Image },
    { format: "pdf", icon: FileText },
  ] as const;
</script>

<!-- The two file types of an Unduh menu (K6); same entries in the form and in Riwayat. -->
{#each FORMATS as { format, icon } (format)}
  <MenuEntry
    {icon}
    label={label(menu[format].label)}
    hint={hints ? menu[format].hint : undefined}
    onSelect={() => {
      onPick(format);
    }}
  />
{/each}
