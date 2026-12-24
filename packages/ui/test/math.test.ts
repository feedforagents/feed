import { expect, test } from "vitest";
import { bigIntSqrt } from "../src/lib/math.ts";

test("bigIntSqrt floors the root and rejects negative input", () => {
  expect(bigIntSqrt(0n)).toBe(0n);
  expect(bigIntSqrt(1n)).toBe(1n);
  expect(bigIntSqrt(17n)).toBe(4n);
  expect(() => bigIntSqrt(-4n)).toThrow(RangeError);
});
