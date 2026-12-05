<script lang="ts">
  import { Tabs } from "bits-ui";
  import { t } from "$lib/i18n";
  import { app, type Tab } from "./app.svelte";

  const TABS: readonly Tab[] = ["form", "look", "history"];

  let list = $state<HTMLElement | null>(null);
  /** Where the active tab sits inside the list, for the sliding pill. */
  let pill = $state<{ x: number; width: number } | null>(null);

  function measure(tab: Tab): void {
    const trigger = list?.querySelector<HTMLElement>(`[data-tab="${tab}"]`);
    if (trigger) pill = { x: trigger.offsetLeft, width: trigger.offsetWidth };
  }

  $effect(() => {
    measure(app.tab);
  });

  // Tab widths change with the layout (HP tabs fill the row).
  $effect(() => {
    if (!list) return;
    const observer = new ResizeObserver(() => {
      measure(app.tab);
    });
    observer.observe(list);
    return () => {
      observer.disconnect();
    };
  });
</script>

<Tabs.List
  bind:ref={list}
  class="relative flex gap-1 rounded-lg bg-tab p-1 hp:order-last hp:mb-2 hp:w-full"
  aria-label={t.ui.sectionsLabel}
>
  {#if pill}
    <span
      class="absolute inset-y-1 left-0 rounded-md bg-tab-on shadow-tab transition-[translate,width] duration-300 ease-arrive motion-reduce:transition-none"
      style:translate="{pill.x}px 0"
      style:width="{pill.width}px"
      aria-hidden="true"
    ></span>
  {/if}
  {#each TABS as tab (tab)}
    <Tabs.Trigger value={tab} data-tab={tab} class="tab hp:flex-1">{t.ui.tabs[tab]}</Tabs.Trigger>
  {/each}
</Tabs.List>
