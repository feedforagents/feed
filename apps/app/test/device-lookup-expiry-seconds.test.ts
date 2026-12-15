import { expect, it } from "vitest";
import { decodeDeviceLookup } from "../src/web/types.ts";

it("read a device lookup expiry in seconds as milliseconds", () => {
  expect(decodeDeviceLookup({ userCode: "ABCD", expiresAt: 1_700_000_000 })?.expiresAt).toBe(1_700_000_000_000);
  expect(decodeDeviceLookup({ userCode: "ABCD", expiresAt: 1_700_000_000_000 })?.expiresAt).toBe(1_700_000_000_000);
});
