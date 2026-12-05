<script lang="ts">
  import { ChevronDown, Download, FileText, Image } from "@lucide/svelte";
  import type { ClassValue } from "svelte/elements";
  import { t } from "$lib/i18n";
  import { app } from "./app.svelte";
  import MenuEntry from "./overlay/MenuEntry.svelte";
  import ResponsiveMenu from "./overlay/ResponsiveMenu.svelte";

  interface Props {
    class?: ClassValue;
    iconClass?: string;
    /** Show a chevron after the label (top bar). */
    chevron?: boolean;
  }

  let { class: className, iconClass = "size-4", chevron = false }: Props = $props();

  let open = $state(false);
  const menu = t.ui.downloadMenu;

  // Validate before the format menu opens (K3).
  const getOpen = (): boolean => open;
  const setOpen = (next: boolean): void => {
    open = next && app.requireValid();
  };
  const pick = (): void => {
    app.download();
  };
</script>

<ResponsiveMenu bind:open={getOpen, setOpen} title={menu.title}>
  {#snippet trigger(props)}
    <button {...props} type="button" class={["btn-main", className]}>
      <Download class={iconClass} aria-hidden="true" />{t.ui.toolbar.download}
      {#if chevron}
        <ChevronDown class="-mr-1 ml-0.5 size-4 opacity-80" aria-hidden="true" />
      {/if}
    </button>
  {/snippet}
  <MenuEntry icon={Image} label={menu.png.label} hint={menu.png.hint} onSelect={pick} />
  <MenuEntry icon={FileText} label={menu.pdf.label} hint={menu.pdf.hint} onSelect={pick} />
</ResponsiveMenu>
