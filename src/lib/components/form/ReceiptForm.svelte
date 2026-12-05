<script lang="ts">
  import { CircleAlert, Lock, Pencil } from "@lucide/svelte";
  import { editor } from "$lib/editor/editor.svelte";
  import { t, type ArtworkKind } from "$lib/i18n";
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
    // A cut-off file or one renamed from another format passes the type check but fails here.
    const unreadable = (): void => {
      toasts.show(t.ui.artwork.unreadableImage, CircleAlert);
    };
    reader.onerror = unreadable;
    reader.onload = () => {
      const image = new Image();
      image.onerror = unreadable;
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
    <TextField key="title" class="font-semibold tracking-wide" />
    <NumberField />
  </section>
  <section class="flex flex-col gap-2" aria-labelledby="group-payment">
    <h2 id="group-payment" class="group-head">{t.ui.groups.payment}</h2>
    <TextField key="from" />
    <AmountField />
    <TextField key="purpose" multiline />
  </section>
  <section class="flex flex-col gap-2" aria-labelledby="group-receiver">
    <h2 id="group-receiver" class="group-head">{t.ui.groups.receiver}</h2>
    <div class="grid grid-cols-2 gap-2">
      <TextField key="city" />
      <DateField />
    </div>
    <TextField key="receiver" />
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
