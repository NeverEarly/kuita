<script lang="ts">
  import { parseDate, type DateValue } from "@internationalized/date";
  import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "@lucide/svelte";
  import { Calendar, Popover } from "bits-ui";
  import { todayIso } from "$lib/editor/dates";
  import { editor } from "$lib/editor/editor.svelte";
  import { t } from "$lib/i18n";
  import { fieldId } from "../app.svelte";
  import { phone } from "../media.svelte";
  import { scrimIn, scrimOut } from "../motion";

  const text = t.ui.date;
  const id = fieldId("date");
  const labelId = `${id}-label`;

  let open = $state(false);
  const value = $derived(editor.form.date ? parseDate(editor.form.date) : undefined);

  /** Clicking the chosen day again reports undefined; that keeps the date and just closes. */
  function pick(date: DateValue | undefined): void {
    if (date) editor.setDate(date.toString());
    open = false;
  }
</script>

<div>
  <span class="label" id={labelId}>{t.ui.fields.date}</span>
  <Popover.Root bind:open>
    <Popover.Trigger
      {id}
      class="flex field items-center justify-between text-left"
      aria-labelledby="{labelId} {id}"
      aria-invalid={editor.showInvalid("date")}
    >
      <span class="truncate whitespace-nowrap">
        {editor.form.date ? t.formatDate(editor.form.date) : text.choose}
      </span>
      <CalendarIcon class="size-4 shrink-0 text-muted" aria-hidden="true" />
    </Popover.Trigger>
    <Popover.Portal>
      {#if phone.current}
        {#if open}<div class="scrim" in:scrimIn out:scrimOut></div>{/if}
        <Popover.ContentStatic class="sheet-panel motion-sheet">
          <p class="sheet-title">{t.ui.fields.date}</p>
          {@render calendar("mx-auto w-full max-w-[340px]")}
        </Popover.ContentStatic>
      {:else}
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={8}
          class="popover-panel motion-pop"
        >
          {@render calendar("w-[272px]")}
        </Popover.Content>
      {/if}
    </Popover.Portal>
  </Popover.Root>
</div>

{#snippet calendar(size: string)}
  <Calendar.Root
    type="single"
    {value}
    onValueChange={pick}
    locale={t.code}
    calendarLabel={t.ui.fields.date}
    weekStartsOn={t.weekStartsOn}
    weekdayFormat="short"
    class={["p-1.5", size]}
  >
    {#snippet children({ months, weekdays })}
      <Calendar.Header class="mb-1 flex items-center justify-between">
        <!-- Bits UI's own English labels win over props, so the buttons are rendered here. -->
        <Calendar.PrevButton>
          {#snippet child({ props })}
            <button {...props} class="btn-icon text-muted" aria-label={text.previousMonth}>
              <ChevronLeft class="size-4" aria-hidden="true" />
            </button>
          {/snippet}
        </Calendar.PrevButton>
        <Calendar.Heading class="text-sm font-semibold" />
        <Calendar.NextButton>
          {#snippet child({ props })}
            <button {...props} class="btn-icon text-muted" aria-label={text.nextMonth}>
              <ChevronRight class="size-4" aria-hidden="true" />
            </button>
          {/snippet}
        </Calendar.NextButton>
      </Calendar.Header>
      {#each months as month (month.value.toString())}
        <Calendar.Grid class="w-full border-collapse">
          <Calendar.GridHead>
            <Calendar.GridRow class="grid grid-cols-7 gap-0.5">
              {#each weekdays as weekday (weekday)}
                <Calendar.HeadCell class="py-1 text-center text-[11px] font-semibold text-subtle">
                  {weekday}
                </Calendar.HeadCell>
              {/each}
            </Calendar.GridRow>
          </Calendar.GridHead>
          <Calendar.GridBody class="flex flex-col gap-0.5">
            {#each month.weeks as week, row (row)}
              <Calendar.GridRow class="grid grid-cols-7 gap-0.5">
                {#each week as date (date.toString())}
                  <Calendar.Cell {date} month={month.value} class="p-0">
                    <Calendar.Day
                      class="flex aspect-square w-full items-center justify-center rounded-md text-[13px] tabular-nums outline-none hover:bg-well focus-visible:ring-3 focus-visible:ring-accent/40 data-outside-month:invisible data-selected:bg-accent data-selected:font-semibold data-selected:text-white data-selected:hover:bg-accent-hover data-today:not-data-selected:font-bold data-today:not-data-selected:text-accent-text"
                    />
                  </Calendar.Cell>
                {/each}
              </Calendar.GridRow>
            {/each}
          </Calendar.GridBody>
        </Calendar.Grid>
      {/each}
      <div class="mt-1.5 flex justify-end border-t border-line pt-1.5">
        <button
          type="button"
          class="btn-ghost h-8 px-2.5 text-[13px] text-accent-text"
          onclick={() => {
            pick(parseDate(todayIso()));
          }}
        >
          {text.today}
        </button>
      </div>
    {/snippet}
  </Calendar.Root>
{/snippet}
