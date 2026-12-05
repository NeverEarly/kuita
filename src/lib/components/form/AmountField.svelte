<script lang="ts">
  import { editor } from "$lib/editor/editor.svelte";
  import { LIMITS } from "$lib/editor/rules";
  import { t } from "$lib/i18n";
  import { fieldId } from "../app.svelte";

  const maxDigits = String(LIMITS.amount).length;
  const display = (amount: number): string => (amount ? t.formatAmount(amount) : "");
  const countDigits = (text: string): number => text.replace(/\D/g, "").length;

  /** Caret position just after the given number of digits in the formatted text. */
  function caretAfter(text: string, digits: number): number {
    if (digits <= 0) return 0;
    let seen = 0;
    for (let i = 0; i < text.length; i++) {
      if (/\d/.test(text.charAt(i)) && ++seen === digits) return i + 1;
    }
    return text.length;
  }

  /**
   * Digits only, no leading zeros, grouped by thousands as the user types (U3, K11.1).
   * The caret stays after the same digit it followed before regrouping.
   */
  function apply(field: HTMLInputElement, value: string, caret: number): void {
    const raw = value.replace(/\D/g, "");
    const digits = raw.replace(/^0+/, "").slice(0, maxDigits);
    const zeros = raw.length - raw.replace(/^0+/, "").length;
    const before = Math.min(Math.max(countDigits(value.slice(0, caret)) - zeros, 0), digits.length);
    editor.form.amount = Number(digits);
    field.value = display(editor.form.amount);
    const position = caretAfter(field.value, before);
    field.setSelectionRange(position, position);
  }

  function input(event: Event & { currentTarget: HTMLInputElement }): void {
    const field = event.currentTarget;
    const inputType = event instanceof InputEvent ? event.inputType : "";
    let value = field.value;
    let caret = field.selectionStart ?? value.length;
    // Deleting only a thousands dot keeps every digit; delete the digit beside it instead.
    if (countDigits(value) === countDigits(display(editor.form.amount))) {
      if (inputType === "deleteContentBackward") {
        const index = value.slice(0, caret).search(/\d\D*$/);
        if (index >= 0) {
          value = value.slice(0, index) + value.slice(index + 1);
          caret = index;
        }
      } else if (inputType === "deleteContentForward") {
        const offset = value.slice(caret).search(/\d/);
        if (offset >= 0) value = value.slice(0, caret + offset) + value.slice(caret + offset + 1);
      }
    }
    apply(field, value, caret);
  }

  /** Pasted amounts may carry cents ("1.500.000,00"); only the whole rupiah is kept. */
  function paste(event: ClipboardEvent & { currentTarget: HTMLInputElement }): void {
    event.preventDefault();
    const field = event.currentTarget;
    const whole = (event.clipboardData?.getData("text") ?? "")
      .trim()
      .replace(/[.,]\d{1,2}$/, "")
      .replace(/\D/g, "");
    const start = field.selectionStart ?? field.value.length;
    const end = field.selectionEnd ?? start;
    const value = field.value.slice(0, start) + whole + field.value.slice(end);
    apply(field, value, start + whole.length);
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
      onpaste={paste}
    />
  </span>
</label>
