import { expect, it } from "vitest";
import { decodeDeviceLookup, decodeOAuthConsent } from "../src/web/types.ts";

it("read consent and device scopes case-insensitively", () => {
  expect(decodeOAuthConsent({ clientId: "c1", scopes: ["Read", " Social:Write ", "TRADE"] })?.scopes)
    .toEqual(["read", "social:write", "trade"]);
  expect(decodeDeviceLookup({ userCode: "ABCD", scopes: "Read Messages" })?.scopes)
    .toEqual(["read", "messages"]);
});
