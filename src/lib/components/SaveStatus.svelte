<script lang="ts">
  import { Check } from "@lucide/svelte";
  import { editor } from "$lib/editor/editor.svelte";
  import { t } from "$lib/i18n";

  let { class: className = "" }: { class?: string } = $props();
</script>

{#if editor.dirty}
  <span class={["flex items-center gap-1.5 text-muted", className]} title={t.ui.status.unsavedHint}>
    <span class="size-1.5 rounded-full bg-warn"></span>{t.ui.status.unsaved}
  </span>
{:else if editor.editingId}
  <span class={["flex items-center gap-1.5 text-muted", className]}>
    <Check class="size-3.5" aria-hidden="true" />{t.ui.status.saved}
  </span>
{/if}
