<script lang="ts">
  import type { ClassValue } from "svelte/elements";
  import type { AnyTemplate, ColorId, ReceiptData } from "$lib/templates";

  interface Props {
    template: AnyTemplate;
    color: ColorId;
    data: ReceiptData;
    class?: ClassValue;
  }

  let { template, color, data, class: className }: Props = $props();
</script>

<!-- A small receipt on the grey well, with a hairline shadow so the paper edge shows. -->
<span
  class={[
    "block rounded-lg bg-well [&>svg]:block [&>svg]:h-auto [&>svg]:w-full [&>svg]:drop-shadow-[0_1px_1px_rgb(24_24_27/0.1)]",
    className,
  ]}
>
  <template.component {data} {color} />
</span>
