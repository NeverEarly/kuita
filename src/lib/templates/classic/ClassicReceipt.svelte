<script lang="ts">
  import { t } from "$lib/i18n";
  import ArtworkLayer from "../ArtworkLayer.svelte";
  import { HAND_FONT, SERIF_FONT } from "../fonts";
  import { fitLine, fitWrapped, textWidth } from "../text-fit";
  import type { ReceiptProps } from "../types";
  import CaptionStrip from "./CaptionStrip.svelte";
  import CrackleStrip from "./CrackleStrip.svelte";
  import Frame from "./Frame.svelte";
  import { FRAME, LAYOUT as L, SIGNATURE_CENTRE, STAMP_CENTRE, VIEW } from "./layout";
  import { CLASSIC_VARIANTS, type ClassicColorId } from "./variants";

  let { data, color }: ReceiptProps<ClassicColorId> = $props();

  const variant = $derived(CLASSIC_VARIANTS[color]);
  const palette = $derived(variant.palette);
  const underline = $derived(variant.underline);

  const sign = L.sign;
  const money = L.money;
  const valueWidth = L.contentRight - L.valueX;

  // Money box: a slanted tab behind "Rp" and a slanted band behind the amount.
  const moneyBottom = money.y + money.height;
  const moneyTabPath = `M${money.x} ${money.y + 14} H${money.x + 122} L${money.x + 98} ${moneyBottom - 14} H${money.x} Z`;
  const moneyBandPath = `M${money.x + 132} ${money.y + 24} H${money.x + money.width - 8} L${money.x + money.width - 32} ${moneyBottom - 22} H${money.x + 106} Z`;

  const titleText = $derived(data.title.toUpperCase());
  const titleSize = $derived(
    fitLine(
      titleText,
      SERIF_FONT,
      L.title.size,
      L.title.minSize,
      L.number.x - L.contentX - 40,
      700,
    ),
  );

  const numberText = $derived(`${t.receipt.numberPrefix} ${data.number}`);
  const numberSize = $derived(
    fitLine(numberText, SERIF_FONT, L.number.size, L.number.minSize, L.number.width - 40),
  );

  const fromSize = $derived(fitLine(data.from, HAND_FONT, L.valueSize, 26, valueWidth - 24));

  const amountText = $derived(
    data.amount ? `${t.receipt.currency}${t.formatAmount(data.amount)}` : "",
  );
  const moneyText = $derived(data.amount ? t.formatAmount(data.amount) : "");
  const moneySize = $derived(fitLine(moneyText, HAND_FONT, 46, 30, 400));

  // Number words: one line at full size, otherwise two smaller lines inside the box.
  const words = $derived.by(() => {
    const text = data.amount ? t.amountInWords(data.amount) : "";
    const width = L.wordsBox.width - 40;
    if (!text || textWidth(text, HAND_FONT, L.valueSize) <= width) {
      return { size: L.valueSize, lines: text ? [text] : [] };
    }
    return fitWrapped(text, HAND_FONT, 30, 20, [width, width]);
  });

  const purpose = $derived(
    fitWrapped(data.purpose.replace(/\n/g, " "), HAND_FONT, L.valueSize, 28, [
      valueWidth - 24,
      L.purposeLine2.width,
    ]),
  );

  const cityDate = $derived([data.city, t.formatDate(data.date)].filter(Boolean).join(", "));
  const cityDateSize = $derived(fitLine(cityDate, HAND_FONT, 34, 20, sign.maxWidth));
  const nameSize = $derived(
    fitLine(data.receiver, HAND_FONT, 36, 22, sign.lineX2 - sign.lineX1 - 20),
  );
</script>

{#snippet label(text: string, y: number)}
  <text x={L.labelX} {y} font-family={SERIF_FONT} font-size={L.labelSize} fill={palette.text}>
    {text}
  </text>
  <text x={L.colonX} {y} font-family={SERIF_FONT} font-size={L.labelSize} fill={palette.text}>
    :
  </text>
{/snippet}

{#snippet hand(
  text: string | undefined,
  x: number,
  y: number,
  size: number,
  anchor: "start" | "middle" = "start",
)}
  {#if text}
    <text {x} {y} font-family={HAND_FONT} font-size={size} fill={palette.ink} text-anchor={anchor}>
      {text}
    </text>
  {/if}
{/snippet}

{#snippet rule(x1: number, x2: number, y: number)}
  <line
    {x1}
    y1={y}
    {x2}
    y2={y}
    stroke={underline.color}
    stroke-width={underline.width}
    stroke-dasharray={underline.dash}
  />
{/snippet}

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="{VIEW.x} {VIEW.y} {VIEW.width} {VIEW.height}"
  width={VIEW.width}
  height={VIEW.height}
>
  <rect
    x={FRAME.x}
    y={FRAME.y}
    width={FRAME.right - FRAME.x}
    height={FRAME.bottom - FRAME.y}
    fill={palette.paper}
  />
  {#if variant.strip === "caption"}
    <CaptionStrip {palette} />
  {:else}
    <CrackleStrip {palette} />
  {/if}
  <Frame {variant} />

  <text
    x={L.contentX}
    y={L.title.y}
    font-family={SERIF_FONT}
    font-weight="700"
    font-size={titleSize}
    fill={palette.title}
  >
    {titleText}
  </text>
  <rect
    x={L.number.x}
    y={L.number.y}
    width={L.number.width}
    height={L.number.height}
    rx="6"
    fill={palette.box}
  />
  {#if data.number}
    <text
      x={L.number.x + L.number.width / 2}
      y={L.number.y + L.number.height / 2 + numberSize * 0.36}
      font-family={SERIF_FONT}
      font-size={numberSize}
      fill={palette.title}
      text-anchor="middle"
    >
      {numberText}
    </text>
  {:else}
    <text
      x={L.number.x + 24}
      y={L.number.y + L.number.height / 2 + 12}
      font-family={SERIF_FONT}
      font-size={L.number.size}
      fill={palette.title}
    >
      {t.receipt.numberPrefix}
    </text>
    {@render rule(
      L.number.x + 90,
      L.number.x + L.number.width - 24,
      L.number.y + L.number.height / 2 + 14,
    )}
  {/if}
  <rect
    x={L.contentX - 2}
    y={L.rule.y - 1.5}
    width={L.contentRight - L.contentX + 2}
    height="3"
    fill={palette.rule}
  />

  {@render label(t.receipt.fromLabel, L.rows.from)}
  {@render hand(data.from, L.valueX + 12, L.rows.from - 4, fromSize)}
  {@render rule(L.valueX - 4, L.contentRight, L.rows.from + L.lineOffset)}

  {@render label(t.receipt.amountLabel, L.rows.amount)}
  {@render hand(amountText, L.valueX + 12, L.rows.amount - 4, L.valueSize)}
  {@render rule(L.valueX - 4, L.contentRight, L.rows.amount + L.lineOffset)}

  {@render label(t.receipt.amountInWordsLabel, L.rows.words)}
  <rect
    x={L.wordsBox.x}
    y={L.wordsBox.y}
    width={L.wordsBox.width}
    height={L.wordsBox.height}
    rx="6"
    fill={palette.box}
  />
  {#if underline.dash && words.lines.length < 2}
    {@render rule(
      L.wordsBox.x + 10,
      L.wordsBox.x + L.wordsBox.width - 10,
      L.wordsBox.y + L.wordsBox.height - 10,
    )}
  {/if}
  {#if words.lines.length === 2}
    {@render hand(words.lines[0], L.valueX + 10, L.wordsBox.y + 31, words.size)}
    {@render hand(words.lines[1], L.valueX + 10, L.wordsBox.y + 63, words.size)}
  {:else}
    {@render hand(words.lines[0], L.valueX + 10, L.rows.words, words.size)}
  {/if}

  {@render label(t.receipt.purposeLabel, L.rows.purpose)}
  {@render hand(purpose.lines[0], L.valueX + 12, L.rows.purpose - 4, purpose.size)}
  {@render rule(L.valueX - 4, L.contentRight, L.rows.purpose + L.lineOffset)}
  {#if purpose.lines[1]}
    {@render hand(purpose.lines[1], L.valueX + 12, L.purposeLine2.y - 4, purpose.size)}
    {@render rule(
      L.valueX - 4,
      L.valueX + L.purposeLine2.width + 20,
      L.purposeLine2.y + L.lineOffset,
    )}
  {/if}

  {@render hand(cityDate, sign.cx, sign.cityY, cityDateSize, "middle")}
  <text
    x={sign.cx}
    y={sign.roleY}
    font-family={SERIF_FONT}
    font-size={L.labelSize}
    fill={palette.text}
    text-anchor="middle"
  >
    {t.receipt.receiverRole}
  </text>
  <!-- Signature after stamp, so it is drawn on top (K5). -->
  {#if data.stamp}
    <ArtworkLayer
      artwork={data.stamp}
      placement={data.stampPlacement}
      cx={STAMP_CENTRE.x}
      cy={STAMP_CENTRE.y}
    />
  {/if}
  {#if data.signature}
    <ArtworkLayer
      artwork={data.signature}
      placement={data.signaturePlacement}
      cx={SIGNATURE_CENTRE.x}
      cy={SIGNATURE_CENTRE.y}
    />
  {/if}
  <line
    x1={sign.lineX1}
    y1={sign.lineY}
    x2={sign.lineX2}
    y2={sign.lineY}
    stroke={palette.text}
    stroke-width="2"
  />
  {@render hand(data.receiver, sign.cx, sign.nameY, nameSize, "middle")}
  <text
    x={sign.cx}
    y={sign.captionY}
    font-family={SERIF_FONT}
    font-size="28"
    fill={palette.text}
    text-anchor="middle"
  >
    {t.receipt.signatureCaption}
  </text>

  <rect x={money.x} y={money.y} width={money.width} height="5" fill={palette.frame} />
  <rect x={money.x} y={money.y + 9} width={money.width} height="2.5" fill={palette.frame} />
  <rect
    x={money.x}
    y={money.y + 14}
    width={money.width}
    height={money.height - 28}
    fill={palette.boxLight}
  />
  <path d={moneyTabPath} fill={palette.box} />
  <path d={moneyBandPath} fill={palette.box} />
  <rect
    x={money.x}
    y={money.y + money.height - 11.5}
    width={money.width}
    height="2.5"
    fill={palette.frame}
  />
  <rect
    x={money.x}
    y={money.y + money.height - 5}
    width={money.width}
    height="5"
    fill={palette.frame}
  />
  <text
    x={money.x + 14}
    y={money.y + 82}
    font-family={SERIF_FONT}
    font-weight="700"
    font-size="48"
    fill={palette.title}
  >
    {t.receipt.currency}
  </text>
  {#if underline.dash && !moneyText}
    {@render rule(money.x + 130, money.x + money.width - 45, money.y + 90)}
  {/if}
  {@render hand(moneyText, money.x + 150, money.y + 82, moneySize)}
</svg>
