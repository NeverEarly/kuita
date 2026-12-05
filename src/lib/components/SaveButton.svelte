<script lang="ts">
  import { Save } from "@lucide/svelte";
  import type { ClassValue } from "svelte/elements";
  import { t } from "$lib/i18n";
  import { app } from "./app.svelte";

  interface Props {
    class?: ClassValue;
    iconClass?: string;
    /** Top bar: hover hint, and the label hides on narrow PC widths. */
    topBar?: boolean;
  }

  let { class: className, iconClass = "size-4", topBar = false }: Props = $props();
</script>

<button
  type="button"
  class={["btn-quiet", className]}
  title={topBar ? t.ui.toolbar.saveHint : undefined}
  onclick={() => app.save()}
>
  <Save class={iconClass} aria-hidden="true" /><span class={[topBar && "narrow:sr-only"]}>
    {t.ui.toolbar.save}
  </span>
</button>
