<script lang="ts">
  import { CircleAlert, Lock, Pencil } from "@lucide/svelte";
  import { editor, LIMITS } from "$lib/editor/editor.svelte";
  import { t, type ArtworkKind } from "$lib/i18n";
  import { fieldId } from "../app.svelte";
  import { toasts } from "../overlay/toasts.svelte";
  import AmountField from "./AmountField.svelte";
  import ArtworkRow from "./ArtworkRow.svelte";
  import BackgroundRemovalDialog from "./BackgroundRemovalDialog.svelte";
  import DateField from "./DateField.svelte";
  import NumberField from "./NumberField.svelte";
  import SignaturePad from "./SignaturePad.svelte";
  import TextField from "./TextField.svelte";

  const IMAGE_TYPES = ["image/png", "image/jpeg"]; // K11.7

  let fileInput = $state<HTMLInputElement>();
  let uploadKind: ArtworkKind = "stamp";
  let drawing = $state(false);
  let removal = $state<{ open: boolean; kind: ArtworkKind; image: HTMLImageElement | null }>({
    open: false,
    kind: "stamp",
    image: null,
  });

  function pickImage(kind: ArtworkKind): void {
    uploadKind = kind;
    if (!fileInput) return;
    fileInput.value = "";
    fileInput.click();
  }

  function loadImage(event: Event & { currentTarget: HTMLInputElement }): void {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      toasts.show(t.ui.artwork.wrongFileType, CircleAlert);
      return;
    }
    const kind = uploadKind;
    // A data URL keeps the canvas readable for background removal.
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        removal = { open: true, kind, image };
      };
      image.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }
</script>

<form
  class="flex flex-col gap-4 px-4 pt-1.5 pb-4 hp:pt-1 hp:pb-3"
  autocomplete="off"
  novalidate
  onsubmit={(event) => {
    event.preventDefault();
  }}
>
  {#if editor.editing}
    <div
      class="flex items-center gap-2 rounded-lg bg-accent-soft px-3 py-2 text-[13px] text-accent-text"
    >
      <Pencil class="size-3.5 shrink-0" aria-hidden="true" />
      <span>{t.ui.editing(editor.editing.number)}</span>
    </div>
  {/if}
  <!-- Groups follow the receipt: header, payment, then the signing block. -->
  <section class="grid grid-cols-[1fr_1.35fr] gap-2">
    <TextField key="title" maxlength={LIMITS.title} class="font-semibold tracking-wide" />
    <NumberField />
  </section>
  <section class="flex flex-col gap-2" aria-labelledby="group-payment">
    <h2 id="group-payment" class="group-head">{t.ui.groups.payment}</h2>
    <TextField key="from" maxlength={LIMITS.from} />
    <AmountField />
    <label>
      <span class="label flex items-baseline justify-between">
        {t.ui.fields.purpose}
        <span class="text-[11.5px] font-normal text-subtle tabular-nums">
          {t.ui.purposeCount(editor.form.purpose.length, LIMITS.purpose)}
        </span>
      </span>
      <textarea
        id={fieldId("purpose")}
        rows="2"
        class="field-area"
        maxlength={LIMITS.purpose}
        bind:value={editor.form.purpose}
        aria-invalid={editor.showInvalid("purpose")}></textarea>
    </label>
  </section>
  <section class="flex flex-col gap-2" aria-labelledby="group-receiver">
    <h2 id="group-receiver" class="group-head">{t.ui.groups.receiver}</h2>
    <div class="grid grid-cols-2 gap-2">
      <TextField key="city" maxlength={LIMITS.city} />
      <DateField />
    </div>
    <TextField key="receiver" maxlength={LIMITS.receiver} />
    <div class="divide-y divide-line rounded-lg border border-line">
      <ArtworkRow
        kind="signature"
        onDraw={() => (drawing = true)}
        onUpload={() => {
          pickImage("signature");
        }}
      />
      <ArtworkRow
        kind="stamp"
        onUpload={() => {
          pickImage("stamp");
        }}
      />
    </div>
  </section>
  <p class="-mt-2 flex items-center gap-1.5 text-xs text-muted">
    <Lock class="size-3.5 shrink-0" aria-hidden="true" />{t.ui.privacy}
  </p>
</form>

<input
  bind:this={fileInput}
  type="file"
  accept={IMAGE_TYPES.join(",")}
  hidden
  onchange={loadImage}
/>
<SignaturePad bind:open={drawing} />
<BackgroundRemovalDialog bind:open={removal.open} kind={removal.kind} image={removal.image} />
