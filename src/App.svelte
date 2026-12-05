<script lang="ts">
  // Temporary page: shows every template colour with sample data until the app shell is ported.
  import { sampleReceipt, templates } from "$lib/templates";

  const data = sampleReceipt();
</script>

<main class="mx-auto flex max-w-5xl flex-col gap-8 p-8">
  {#each templates as template (template.id)}
    {#each template.colors as color (color.id)}
      <div class="paper-shadow [&>svg]:h-auto [&>svg]:w-full">
        <template.component {data} color={color.id} />
      </div>
    {/each}
  {/each}
</main>
