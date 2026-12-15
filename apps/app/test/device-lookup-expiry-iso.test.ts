import { expect, it } from "vitest";
import { decodeDeviceLookup } from "../src/web/types.ts";

it("read a device lookup expiry sent as an ISO timestamp", () => {
  const info = decodeDeviceLookup({ userCode: "ABCD", clientName: "Claude", expiresAt: "2023-11-14T22:13:20.000Z" });
  expect(info?.expiresAt).toBe(1_700_000_000_000);
});
