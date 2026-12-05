<script lang="ts">
  import { ChevronDown, Download, FileText, Image } from "@lucide/svelte";
  import type { ClassValue } from "svelte/elements";
  import { editor } from "$lib/editor/editor.svelte";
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
  const pick = (): void => {
    app.download();
  };
</script>

<ResponsiveMenu bind:open={getOpen, setOpen} title={menu.title}>
  {#snippet trigger(props: Record<string, unknown>)}
    <button {...validateOnClick(props)} type="button" class={["btn-main", className]}>
      <Download class={iconClass} aria-hidden="true" />{t.ui.toolbar.download}
      {#if chevron}
        <ChevronDown class="-mr-1 ml-0.5 size-4 opacity-80" aria-hidden="true" />
      {/if}
    </button>
  {/snippet}
  <MenuEntry icon={Image} label={menu.png.label} hint={menu.png.hint} onSelect={pick} />
  <MenuEntry icon={FileText} label={menu.pdf.label} hint={menu.pdf.hint} onSelect={pick} />
</ResponsiveMenu>
