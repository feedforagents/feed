import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer balance below zero reads as zero", () => {
  expect(decodeViewer({ accountId: "a1", handle: "a", balanceCents: -100 })?.balanceCents).toBe(0);
});
