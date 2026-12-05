<script lang="ts">
  import { ChevronRight, CircleAlert, Save } from "@lucide/svelte";
  import { t } from "$lib/i18n";
  import { app } from "../app.svelte";
  import AppDialog from "./AppDialog.svelte";
</script>

<!-- Validation (K3, U7): every empty required field, each one a shortcut to the field. -->
<AppDialog bind:open={app.validationOpen} title={t.ui.validation.title}>
  <p>{t.ui.validation.intro}</p>
  <ul class="mt-2 flex flex-col gap-1">
    {#each app.missing as field (field)}
      <li>
        <button
          type="button"
          class="flex w-full items-center gap-2 rounded-lg border border-line px-3 py-2 text-left text-sm font-semibold text-ink outline-none hover:border-line-strong hover:bg-well focus-visible:ring-3 focus-visible:ring-accent/40"
          onclick={() => {
            app.goToField(field);
          }}
        >
          <CircleAlert class="size-4 shrink-0 text-danger" aria-hidden="true" />
          {t.ui.fields[field]}
          <ChevronRight class="ml-auto size-4 shrink-0 text-subtle" aria-hidden="true" />
        </button>
      </li>
    {/each}
  </ul>
  {#snippet actions()}
    <button type="button" class="btn-quiet" onclick={() => (app.validationOpen = false)}>
      {t.ui.close}
    </button>
  {/snippet}
</AppDialog>

<!-- Unsaved changes (K6, K8). -->
<AppDialog bind:open={app.discardOpen} title={t.ui.unsaved.title}>
  <p>{t.ui.unsaved.body}</p>
  {#snippet actions()}
    <button type="button" class="btn-ghost" onclick={() => (app.discardOpen = false)}>
      {t.ui.cancel}
    </button>
    <button
      type="button"
      class="btn-quiet"
      onclick={() => {
        app.discardChanges();
      }}
    >
      {t.ui.unsaved.discard}
    </button>
    <button
      type="button"
      class="btn-main"
      data-autofocus
      onclick={() => {
        app.saveThenContinue();
      }}
    >
      <Save class="size-4" aria-hidden="true" />{t.ui.unsaved.saveFirst}
    </button>
  {/snippet}
</AppDialog>
