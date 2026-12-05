<script lang="ts">
  import { flip } from "svelte/animate";
  import { flipDuration, leave, rise } from "../motion";
  import { toasts } from "./toasts.svelte";
</script>

<div
  class="pointer-events-none fixed inset-x-0 bottom-5 z-60 flex flex-col items-center gap-2 px-4 hp:bottom-[76px]"
  aria-live="polite"
>
  {#each toasts.items as toast (toast.id)}
    <div
      in:rise
      out:leave
      animate:flip={{ duration: flipDuration() }}
      class="pointer-events-auto flex max-w-[460px] items-center gap-2.5 rounded-xl bg-ink py-2.5 pr-2 pl-3.5 text-sm text-white shadow-[0_12px_32px_rgb(24_24_27/0.25)] hp:w-full"
    >
      <toast.icon class="size-4 shrink-0 text-accent-light" aria-hidden="true" />
      <span class="flex-1 py-0.5 leading-snug">{toast.text}</span>
      {#each toast.actions as action (action.label)}
        <button
          type="button"
          class={[
            "h-8 shrink-0 rounded-md px-2.5 text-[13px] font-semibold outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-accent-light",
            action.muted ? "text-subtle" : "text-accent-light",
          ]}
          onclick={() => {
            toasts.dismiss(toast.id);
            action.onClick?.();
          }}
        >
          {action.label}
        </button>
      {/each}
      {#if !toast.sticky}<span class="w-1"></span>{/if}
    </div>
  {/each}
</div>
