<script lang="ts">
  import { Dialog } from "bits-ui";
  import type { Snippet } from "svelte";

  interface Props {
    open: boolean;
    title: string;
    /** Wider body, for side-by-side content. */
    wide?: boolean;
    children: Snippet;
    /** Buttons; a button with `data-autofocus` gets focus when the dialog opens. */
    actions: Snippet;
  }

  let { open = $bindable(), title, wide = false, children, actions }: Props = $props();

  let content = $state<HTMLElement | null>(null);

  function focusPreferred(event: Event): void {
    const preferred = content?.querySelector<HTMLElement>("[data-autofocus]");
    if (!preferred) return;
    event.preventDefault();
    preferred.focus();
  }
</script>

<!-- Centred dialog on PC, bottom sheet on HP (K11.6: never a browser dialog). -->
<Dialog.Root bind:open>
  <Dialog.Portal>
    <Dialog.Overlay class="scrim-alert motion-fade" data-alert-scrim />
    <Dialog.Content
      bind:ref={content}
      data-alert
      class={[
        "fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-48px)] w-[calc(100%-48px)] motion-dialog -translate-1/2 overflow-y-auto rounded-xl bg-bg p-5 shadow-[0_24px_60px_rgb(24_24_27/0.22)] outline-none",
        "hp:top-auto hp:bottom-0 hp:left-0 hp:w-full hp:max-w-none hp:translate-0 hp:rounded-t-2xl hp:rounded-b-none hp:px-4 hp:pt-5 hp:pb-6",
        wide ? "max-w-[540px]" : "max-w-[400px]",
      ]}
      onOpenAutoFocus={focusPreferred}
    >
      <Dialog.Title class="text-base font-bold">{title}</Dialog.Title>
      <div class="mt-2 text-sm leading-relaxed text-muted">{@render children()}</div>
      <div class="mt-5 flex justify-end gap-2 hp:flex-col-reverse [&>button]:hp:h-11">
        {@render actions()}
      </div>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
