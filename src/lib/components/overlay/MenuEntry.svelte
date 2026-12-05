<script lang="ts">
  import { DropdownMenu } from "bits-ui";
  import type { Component } from "svelte";

  interface Props {
    icon: Component;
    label: string;
    hint?: string;
    /** Accent colours, for the entry the app recommends right now. */
    emphasis?: boolean;
    /** Red, for destructive actions. */
    danger?: boolean;
    disabled?: boolean;
    onSelect: () => void;
  }

  let {
    icon: Icon,
    label,
    hint,
    emphasis = false,
    danger = false,
    disabled = false,
    onSelect,
  }: Props = $props();
</script>

<DropdownMenu.Item
  class={[
    "menu-item",
    danger && "text-danger hover:bg-danger-soft data-highlighted:bg-danger-soft",
  ]}
  {disabled}
  {onSelect}
>
  <span
    class={[
      "flex size-8 shrink-0 items-center justify-center rounded-md",
      danger
        ? "bg-danger-soft"
        : emphasis
          ? "bg-accent-soft text-accent-text"
          : "bg-well text-muted",
    ]}
  >
    <Icon class="size-4" aria-hidden="true" />
  </span>
  <span class="flex flex-col">
    <b class={["font-semibold", emphasis && "text-accent-text"]}>{label}</b>
    {#if hint}<small class="text-xs text-muted">{hint}</small>{/if}
  </span>
</DropdownMenu.Item>
