import { describe, expect, it } from "vitest";
import { amountInWords } from "./amount-in-words";

describe("amountInWords", () => {
  it.each([
    [1, "Satu rupiah"],
    [11, "Sebelas rupiah"],
    [12, "Dua belas rupiah"],
    [20, "Dua puluh rupiah"],
    [100, "Seratus rupiah"],
    [115, "Seratus lima belas rupiah"],
    [1000, "Seribu rupiah"],
    [1_001_000, "Satu juta seribu rupiah"],
    [2_500_000, "Dua juta lima ratus ribu rupiah"],
    [10_000_000_000, "Sepuluh miliar rupiah"],
  ])("spells %i", (amount, expected) => {
    expect(amountInWords(amount)).toBe(expected);
  });

  it("spells the largest allowed amount", () => {
    expect(amountInWords(999_999_999_999)).toBe(
      "Sembilan ratus sembilan puluh sembilan miliar sembilan ratus sembilan puluh sembilan juta " +
        "sembilan ratus sembilan puluh sembilan ribu sembilan ratus sembilan puluh sembilan rupiah",
    );
  });
});
