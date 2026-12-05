<script lang="ts">
  import type { ClassValue } from "svelte/elements";
  import EditablePreview from "./EditablePreview.svelte";
  import MoveHint from "./MoveHint.svelte";

  /** HP: the editable receipt on its grey well, with the move hint under it (U10). */

  let { class: className }: { class?: ClassValue } = $props();
</script>

<div class={["rounded-2xl bg-well px-3 pt-6 pb-3", className]}>
  <EditablePreview />
  <MoveHint class="pt-4 leading-snug" />
</div>
