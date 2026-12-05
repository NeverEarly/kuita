<script lang="ts">
  import { Check } from "@lucide/svelte";
  import { RadioGroup } from "bits-ui";
  import { editor } from "$lib/editor/editor.svelte";
  import { t } from "$lib/i18n";
  import { sampleReceipt, templates } from "$lib/templates";
  import { app } from "../app.svelte";
  import { phone } from "../media.svelte";
  import PreviewWell from "../preview/PreviewWell.svelte";
  import ScrollArea from "../ScrollArea.svelte";
  import ReceiptThumb from "./ReceiptThumb.svelte";

  /*
   * Tampilan (approved variant A): templates as rows, then the chosen template's colours as
   * cards. Each colour is its own design, so every card shows that colour's full receipt.
   */

  const text = t.ui.look;
  const sample = sampleReceipt();

  function pickTemplate(id: string): void {
    const next = templates.find((template) => template.id === id);
    if (next) editor.templateId = next.id;
  }

  /** The colour is remembered per template (U13). */
  function pickColor(id: string): void {
    const next = editor.template.colors.find((color) => color.id === id);
    if (next) editor.colors[editor.templateId] = next.id;
  }
</script>

{#snippet swatch(color: string, size: string)}
  <span class={[size, "shrink-0 rounded-full ring-1 ring-black/10"]} style:background={color}
  ></span>
{/snippet}

{#snippet chosenMark(on: boolean)}
  <Check class={["size-4 shrink-0 text-accent", !on && "invisible"]} aria-hidden="true" />
{/snippet}

<ScrollArea>
  <div class="flex flex-col gap-4 px-4 pt-1.5 pb-4 hp:pt-1 hp:pb-3">
    <!-- HP has no preview beside the panel, so the receipt sits on top (U14). Hidden tabs stay
         mounted, so it renders only while this tab shows. -->
    {#if phone.current && app.tab === "look"}
      <PreviewWell />
    {/if}

    <section class="flex flex-col gap-2" aria-labelledby="look-templates">
      <h2 id="look-templates" class="group-head">{text.templates}</h2>
      <RadioGroup.Root
        value={editor.templateId}
        onValueChange={pickTemplate}
        aria-labelledby="look-templates"
        class="flex flex-col gap-2"
      >
        {#each templates as template (template.id)}
          {@const names = t.templates[template.id]}
          <RadioGroup.Item
            value={template.id}
            class="flex w-full pick items-center gap-2.5 p-1 pr-3"
          >
            {#snippet children({ checked })}
              <ReceiptThumb
                {template}
                color={editor.colorFor(template.id)}
                data={sample}
                class="w-20 shrink-0 p-1"
              />
              <span class="min-w-0 flex-1">
                <span class="block text-sm font-semibold">{names.name}</span>
                <span class="mt-1 flex items-center gap-2 text-xs text-muted">
                  <span class="flex gap-1">
                    {#each template.colors as color (color.id)}
                      {@render swatch(color.swatch, "size-2.5")}
                    {/each}
                  </span>
                  {text.colorCount(template.colors.length)}
                </span>
              </span>
              {@render chosenMark(checked)}
            {/snippet}
          </RadioGroup.Item>
        {/each}
      </RadioGroup.Root>
    </section>

    <section class="flex flex-col gap-2" aria-labelledby="look-colors">
      <h2 id="look-colors" class="group-head">{text.colors}</h2>
      <RadioGroup.Root
        value={editor.color}
        onValueChange={pickColor}
        aria-labelledby="look-colors"
        class="grid grid-cols-2 gap-2"
      >
        {#each editor.template.colors as color (color.id)}
          <RadioGroup.Item value={color.id} class="flex pick flex-col p-1">
            {#snippet children({ checked })}
              <ReceiptThumb
                template={editor.template}
                color={color.id}
                data={sample}
                class="p-1.5"
              />
              <span class="flex items-center gap-2 px-1 pt-1.5 text-[13px] font-semibold">
                {@render swatch(color.swatch, "size-3.5")}
                <span class="flex-1">{t.templates[editor.templateId].colors[color.id]}</span>
                {@render chosenMark(checked)}
              </span>
            {/snippet}
          </RadioGroup.Item>
        {/each}
      </RadioGroup.Root>
    </section>
  </div>
</ScrollArea>
