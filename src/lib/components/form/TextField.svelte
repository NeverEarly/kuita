<script lang="ts">
  import type { ClassValue } from "svelte/elements";
  import { editor } from "$lib/editor/editor.svelte";
  import { LIMITS } from "$lib/editor/rules";
  import { t } from "$lib/i18n";
  import { fieldId } from "../app.svelte";

  type TextKey = "title" | "from" | "purpose" | "city" | "receiver";

  interface Props {
    key: TextKey;
    /** Renders a textarea with a character counter beside the label. */
    multiline?: boolean;
    class?: ClassValue;
  }

  let { key, multiline = false, class: className }: Props = $props();

  const id = $derived(fieldId(key));
  const countId = $derived(`${id}-count`);
  const maxlength = $derived(LIMITS[key]);
</script>

<label>
  {#if multiline}
    <span class="label flex items-baseline justify-between">
      {t.ui.fields[key]}
      <!-- Kept out of the field's name; read once as its description instead. -->
      <span
        id={countId}
        class="text-[11.5px] font-normal text-subtle tabular-nums"
        aria-hidden="true"
      >
        {t.ui.charCount(editor.form[key].length, maxlength)}
      </span>
    </span>
    <textarea
      {id}
      rows="2"
      class={["field-area", className]}
      {maxlength}
      bind:value={editor.form[key]}
      aria-invalid={editor.showInvalid(key)}
      aria-describedby={countId}></textarea>
  {:else}
    <span class="label">{t.ui.fields[key]}</span>
    <input
      {id}
      class={["field", className]}
      {maxlength}
      autocomplete="off"
      bind:value={editor.form[key]}
      aria-invalid={editor.showInvalid(key)}
    />
  {/if}
</label>
