import { expect, it } from "vitest";
import { decodeDeviceLookup } from "../src/web/types.ts";

it("a device lookup expiry below zero reads as no expiry", () => {
  expect(decodeDeviceLookup({ userCode: "ABC", expiresAt: -1 })?.expiresAt).toBe(0);
});
