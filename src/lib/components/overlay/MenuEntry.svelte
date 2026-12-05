<script lang="ts">
  import { DropdownMenu } from "bits-ui";
  import type { Component } from "svelte";

  interface Props {
    icon: Component;
    label: string;
    hint?: string;
    onSelect: () => void;
  }

  let { icon: Icon, label, hint, onSelect }: Props = $props();
</script>

<DropdownMenu.Item class="menu-item" {onSelect}>
  <span class="flex size-8 shrink-0 items-center justify-center rounded-md bg-well text-muted">
    <Icon class="size-4" aria-hidden="true" />
  </span>
  <span class="flex flex-col">
    <b class="font-semibold">{label}</b>
    {#if hint}<small class="text-xs text-muted">{hint}</small>{/if}
  </span>
</DropdownMenu.Item>
