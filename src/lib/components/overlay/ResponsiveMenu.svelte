<script lang="ts">
  import { DropdownMenu } from "bits-ui";
  import type { Snippet } from "svelte";
  import { phone } from "../media.svelte";
  import { scrimIn, scrimOut } from "../motion";

  interface Props {
    open?: boolean;
    /** Small heading above the items; bigger on the HP sheet. */
    title: string;
    align?: "start" | "end";
    /** Renders the trigger button with Bits UI's props spread on it. */
    trigger: Snippet<[Record<string, unknown>]>;
    /** Menu items; use DropdownMenu.Item with the `menu-item` class. */
    children: Snippet;
  }

  let { open = $bindable(false), title, align = "end", trigger, children }: Props = $props();
</script>

<!-- Dropdown on PC, bottom sheet on HP. -->
<DropdownMenu.Root bind:open>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}
      {@render trigger(props)}
    {/snippet}
  </DropdownMenu.Trigger>
  <DropdownMenu.Portal>
    {#if phone.current}
      {#if open}<div class="scrim" in:scrimIn out:scrimOut></div>{/if}
      <DropdownMenu.ContentStatic class="sheet-panel motion-sheet">
        <p class="sheet-title">{title}</p>
        {@render children()}
      </DropdownMenu.ContentStatic>
    {:else}
      <DropdownMenu.Content
        {align}
        sideOffset={6}
        collisionPadding={8}
        class="popover-panel min-w-60 motion-pop"
      >
        <p class="px-2.5 pt-1 pb-1 text-xs font-semibold text-muted">{title}</p>
        {@render children()}
      </DropdownMenu.Content>
    {/if}
  </DropdownMenu.Portal>
</DropdownMenu.Root>
