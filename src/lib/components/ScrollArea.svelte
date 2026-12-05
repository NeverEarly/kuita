<script lang="ts">
  import { OverlayScrollbars } from "overlayscrollbars";
  import { OverlayScrollbarsComponent } from "overlayscrollbars-svelte";
  import type { Snippet } from "svelte";

  let { children }: { children: Snippet } = $props();

  // PC mice get the floating scrollbar; touch screens and macOS already overlay their own (K1).
  const custom =
    window.matchMedia("(pointer: fine)").matches && !OverlayScrollbars.env().scrollbarsOverlaid;
</script>

{#if custom}
  <OverlayScrollbarsComponent
    class="h-full"
    options={{ scrollbars: { theme: "os-theme-kuita", autoHide: "move", autoHideDelay: 900 } }}
    defer
  >
    {@render children()}
  </OverlayScrollbarsComponent>
{:else}
  <div class="h-full overflow-y-auto">{@render children()}</div>
{/if}
