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

<!-- A small receipt on the grey well, with a hairline shadow so the paper edge shows. Hidden
     from screen readers: the sample text would otherwise become the option's name. -->
<span
  class={["receipt-fit block rounded-lg bg-well [&>svg]:drop-shadow-paper-edge", className]}
  aria-hidden="true"
>
  <template.component {data} {color} />
</span>
