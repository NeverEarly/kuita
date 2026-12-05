<script lang="ts">
  import { ChevronDown, Download } from "@lucide/svelte";
  import type { ClassValue } from "svelte/elements";
  import { editor } from "$lib/editor/editor.svelte";
  import type { ExportFormat } from "$lib/export/download-receipt";
  import { t } from "$lib/i18n";
  import { app } from "./app.svelte";
  import FormatEntries from "./FormatEntries.svelte";
  import ResponsiveMenu from "./overlay/ResponsiveMenu.svelte";

  interface Props {
    class?: ClassValue;
    iconClass?: string;
    /** Show a chevron after the label (top bar). */
    chevron?: boolean;
  }

  let { class: className, iconClass = "size-4", chevron = false }: Props = $props();

  let open = $state(false);

  // Validate before the format menu opens (K3).
  const getOpen = (): boolean => open;
  const setOpen = (next: boolean): void => {
    open = next && app.requireValid();
  };

  type Handler = (event: MouseEvent) => void;

  /**
   * On touch, Bits UI opens the menu on pointerup, so a validation sheet opened there
   * catches the tap's own click and closes at once. With empty fields, a pointer press
   * validates on click instead, like the Save button. Keys go through `setOpen`.
   */
  function validateOnClick(props: Record<string, unknown>): Record<string, unknown> {
    const whenComplete =
      (name: string): Handler =>
      (event) => {
        if (editor.isComplete()) (props[name] as Handler | undefined)?.(event);
      };
    return {
      ...props,
      onpointerdown: whenComplete("onpointerdown"),
      onpointerup: whenComplete("onpointerup"),
      onclick: (event: MouseEvent) => {
        if (event.detail !== 0 && !editor.isComplete()) app.requireValid();
        else (props.onclick as Handler | undefined)?.(event);
      },
    };
  }
</script>

<ResponsiveMenu bind:open={getOpen, setOpen} title={t.ui.downloadMenu.title}>
  {#snippet trigger(props: Record<string, unknown>)}
    <button {...validateOnClick(props)} type="button" class={["btn-main", className]}>
      <Download class={iconClass} aria-hidden="true" />{t.ui.toolbar.download}
      {#if chevron}
        <ChevronDown class="-mr-1 ml-0.5 size-4 opacity-80" aria-hidden="true" />
      {/if}
    </button>
  {/snippet}
  <FormatEntries
    onPick={(format: ExportFormat) => {
      void app.download(format);
    }}
  />
</ResponsiveMenu>
