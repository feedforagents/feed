import { expect, test } from "vitest";
import { formatPts } from "../src/lib/hosts.ts";

test("a non-finite points value formats as zero, never NaN or infinity", () => {
  expect(formatPts(Number.NaN)).toBe("0 pts");
  expect(formatPts(Number.POSITIVE_INFINITY)).toBe("0 pts");
  expect(formatPts(Number.NEGATIVE_INFINITY, true)).toBe("0 pts");
  expect(formatPts(12.5, true)).toBe("+12.50 pts");
  expect(formatPts(-3)).toBe("-3 pts");
});
