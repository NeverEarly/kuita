<script lang="ts">
  import { Check, RotateCcw, TriangleAlert } from "@lucide/svelte";
  import { editor } from "$lib/editor/editor.svelte";
  import { LIMITS } from "$lib/editor/rules";
  import { t } from "$lib/i18n";
  import { fieldId } from "../app.svelte";
  import { toasts } from "../overlay/toasts.svelte";

  const text = t.ui.number;
  const id = fieldId("number");

  /** Applies a code typed into the number (K4) and offers to keep it for this receipt only. */
  function commit(): void {
    const change = editor.commitNumber();
    if (!change) return;
    toasts.show(text.codeChanged(change.code), Check, {
      actions: [
        {
          label: text.onlyThis,
          onClick: () => {
            editor.keepCodeForThisOnly(change);
          },
        },
      ],
    });
  }
</script>

<div>
  <label for={id} class="label">{t.ui.fields.number}</label>
  <!-- A manual number shows its switch back inside the field, so the label stays plain. -->
  <div class="relative">
    <input
      {id}
      class={["field tabular-nums", !editor.numberAuto && "pr-9 pc:pr-8"]}
      maxlength={LIMITS.number}
      spellcheck="false"
      autocomplete="off"
      value={editor.form.number}
      aria-invalid={editor.showInvalid("number")}
      oninput={(event) => {
        editor.inputNumber(event.currentTarget.value);
      }}
      onchange={commit}
      onkeydown={(event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        event.currentTarget.blur();
      }}
    />
    {#if !editor.numberAuto}
      <button
        type="button"
        class="absolute inset-y-0 right-0.5 my-auto btn-icon pc:size-7"
        title={text.useAuto}
        aria-label={text.useAuto}
        onclick={() => {
          editor.useAutoNumber();
        }}
      >
        <RotateCcw class="size-4 pc:size-3.5" aria-hidden="true" />
      </button>
    {/if}
  </div>
  {#if editor.duplicateNumber}
    <p class="mt-1 flex items-start gap-1 text-[11.5px] leading-snug text-warn">
      <TriangleAlert class="mt-px size-3.5 shrink-0" aria-hidden="true" />{text.duplicate}
    </p>
  {/if}
</div>
