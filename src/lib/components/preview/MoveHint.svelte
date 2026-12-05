<script lang="ts">
  import { editor } from "$lib/editor/editor.svelte";
  import { t } from "$lib/i18n";

  let { class: className = "" }: { class?: string } = $props();
</script>

<!-- Explains moving and resizing once there is something to move (U10). -->
<p class={["text-center text-xs text-muted", className]}>
  {editor.signature || editor.stamp ? t.ui.artwork.moveHint : ""}
</p>
