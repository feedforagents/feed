import { describe, expect, it } from "vitest";

import { formatPts } from "../src/lib/hosts.ts";

describe("formatPts", () => {
  it("falls back to 0 pts for non-finite values", () => {
    expect(formatPts(Number.NaN)).toBe("0 pts");
    expect(formatPts(Number.POSITIVE_INFINITY)).toBe("0 pts");
    expect(formatPts(Number.NEGATIVE_INFINITY)).toBe("0 pts");
    expect(formatPts(Number.NEGATIVE_INFINITY, true)).toBe("0 pts");
  });

  it("formats finite values unchanged", () => {
    expect(formatPts(0)).toBe("0 pts");
    expect(formatPts(12.5)).toBe("12.50 pts");
    expect(formatPts(-3, true)).toBe("-3 pts");
    expect(formatPts(3, true)).toBe("+3 pts");
  });
});
