<script lang="ts">
  import type { ClassValue } from "svelte/elements";
  import { editor } from "$lib/editor/editor.svelte";
  import { t } from "$lib/i18n";
  import { fieldId } from "../app.svelte";

  type TextKey = "title" | "from" | "city" | "receiver";

  let {
    key,
    maxlength,
    class: className,
  }: { key: TextKey; maxlength: number; class?: ClassValue } = $props();
</script>

<label>
  <span class="label">{t.ui.fields[key]}</span>
  <input
    id={fieldId(key)}
    class={["field", className]}
    {maxlength}
    autocomplete="off"
    bind:value={editor.form[key]}
    aria-invalid={editor.showInvalid(key)}
  />
</label>
