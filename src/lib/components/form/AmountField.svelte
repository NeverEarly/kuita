<script lang="ts">
  import { editor, LIMITS } from "$lib/editor/editor.svelte";
  import { t } from "$lib/i18n";
  import { fieldId } from "../app.svelte";

  const maxDigits = String(LIMITS.amount).length;
  const display = (amount: number): string => (amount ? t.formatAmount(amount) : "");

  /** Digits only, no leading zeros, grouped by thousands as the user types (U3, K11.1). */
  function input(event: Event & { currentTarget: HTMLInputElement }): void {
    const digits = event.currentTarget.value
      .replace(/\D/g, "")
      .replace(/^0+/, "")
      .slice(0, maxDigits);
    editor.form.amount = Number(digits);
    event.currentTarget.value = display(editor.form.amount);
  }
</script>

<label>
  <span class="label">{t.ui.fields.amount}</span>
  <span class="relative block">
    <span
      class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-medium text-muted"
    >
      {t.receipt.currency}
    </span>
    <input
      id={fieldId("amount")}
      class="field pl-9 font-semibold tabular-nums"
      inputmode="numeric"
      autocomplete="off"
      placeholder="0"
      value={display(editor.form.amount)}
      aria-invalid={editor.showInvalid("amount")}
      oninput={input}
    />
  </span>
</label>
