<script lang="ts">
  import { Check, TriangleAlert } from "@lucide/svelte";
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
  <div class="label flex items-baseline justify-between gap-2">
    <label for={id}>{t.ui.fields.number}</label>
    {#if editor.numberAuto}
      <span class="text-[11.5px] font-semibold text-accent-text">{text.auto}</span>
    {:else}
      <span class="flex items-baseline gap-2 text-[11.5px]">
        <span class="font-normal text-subtle">{text.manual}</span>
        <button
          type="button"
          class="link"
          onclick={() => {
            editor.useAutoNumber();
          }}
        >
          {text.useAuto}
        </button>
      </span>
    {/if}
  </div>
  <input
    {id}
    class="peer field tabular-nums"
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
  <p class="mt-1 hidden text-[11.5px] leading-snug text-muted peer-focus:block">
    {editor.numberAuto ? text.helpAuto(editor.code) : text.helpManual}
  </p>
  {#if editor.duplicateNumber}
    <p class="mt-1 flex items-start gap-1 text-[11.5px] leading-snug text-warn">
      <TriangleAlert class="mt-px size-3.5 shrink-0" aria-hidden="true" />{text.duplicate}
    </p>
  {/if}
</div>
