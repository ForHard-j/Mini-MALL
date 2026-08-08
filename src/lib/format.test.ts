import { describe, expect, it } from "vitest";
import { formatPrice, slugify } from "@/lib/format";

describe("format helpers", () => {
  it("formats cents as a Chinese price string", () => {
    expect(formatPrice(69900)).toBe("¥699.00");
    expect(formatPrice(1234)).toBe("¥12.34");
    expect(formatPrice(0)).toBe("¥0.00");
  });

  it("slugifies common product names", () => {
    expect(slugify("Wireless Headphones 2")).toBe("wireless-headphones-2");
    expect(slugify("数码影音")).toBe("数码影音");
    expect(slugify("  A B  C  ")).toBe("a-b-c");
  });
});
