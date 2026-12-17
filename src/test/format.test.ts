import { describe, expect, it } from "vitest";

import { discountPercent, formatRupiah } from "@/lib/format";

describe("formatRupiah", () => {
  it("formats prices as Rp 25.000", () => {
    expect(formatRupiah(25000)).toBe("Rp 25.000");
    expect(formatRupiah(1250000)).toBe("Rp 1.250.000");
    expect(formatRupiah(900)).toBe("Rp 900");
  });
});

describe("discountPercent", () => {
  it("computes the discount from the original price", () => {
    expect(discountPercent(50000, 25000)).toBe(50);
    expect(discountPercent(100000, 30000)).toBe(70);
  });
});
