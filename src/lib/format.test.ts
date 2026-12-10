import { afterEach, describe, expect, it } from "vitest";
import { formatAmountWords, setFormatLang } from "@/lib/format";

describe("formatAmountWords", () => {
  afterEach(() => setFormatLang("id"));

  it("names the size in Indonesian, with up to two decimals", () => {
    setFormatLang("id");
    expect(formatAmountWords(6_000_000)).toBe("6 juta");
    expect(formatAmountWords(6_500_000)).toBe("6,5 juta");
    expect(formatAmountWords(1_250_000_000)).toBe("1,25 miliar");
    expect(formatAmountWords(500_000)).toBe("500 ribu");
    expect(formatAmountWords(2_000_000_000_000)).toBe("2 triliun");
  });

  it("never rounds up into the next figure", () => {
    setFormatLang("id");
    expect(formatAmountWords(6_999_999)).toBe("6,99 juta");
    expect(formatAmountWords(999_999_999)).toBe("999,99 juta");
  });

  it("is empty under a thousand", () => {
    expect(formatAmountWords(999)).toBe("");
    expect(formatAmountWords(0)).toBe("");
  });

  it("uses English words and separators", () => {
    setFormatLang("en");
    expect(formatAmountWords(6_500_000)).toBe("6.5 million");
    expect(formatAmountWords(1_200_000_000)).toBe("1.2 billion");
  });
});
