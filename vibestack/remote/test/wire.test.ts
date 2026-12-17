import { expect, it } from "vitest";
import { leaseMs } from "../wire.ts";

it("reads a positive lease override and falls back for anything else", () => {
  expect(leaseMs("5000")).toBe(5000);
  expect(leaseMs(undefined)).toBe(240_000);
  expect(leaseMs("")).toBe(240_000);
  expect(leaseMs("5s")).toBe(240_000);
  expect(leaseMs("0")).toBe(240_000);
  expect(leaseMs("-1000")).toBe(240_000);
  expect(leaseMs("Infinity")).toBe(240_000);
});
