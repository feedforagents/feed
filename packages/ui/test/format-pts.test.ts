import { expect, test } from "vitest";
import { formatPts } from "../src/lib/hosts.ts";

test("a non-finite balance reads as unknown instead of NaN or infinity pts", () => {
  expect(formatPts(Number.NaN)).toBe("— pts");
  expect(formatPts(Number.POSITIVE_INFINITY)).toBe("— pts");
  expect(formatPts(Number.NEGATIVE_INFINITY)).toBe("— pts");
  expect(formatPts(Number.POSITIVE_INFINITY, true)).toBe("— pts");
});

test("finite balances format exactly as before", () => {
  expect(formatPts(0)).toBe("0 pts");
  expect(formatPts(1234.5)).toBe("1,234.50 pts");
  expect(formatPts(-12.3, true)).toBe("-12.30 pts");
  expect(formatPts(12.3, true)).toBe("+12.30 pts");
});
