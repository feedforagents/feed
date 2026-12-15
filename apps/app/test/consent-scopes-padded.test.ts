import { expect, it } from "vitest";
import { decodeDeviceLookup, decodeOAuthConsent } from "../src/web/types.ts";

it("read padded consent and device scopes as the scopes they name", () => {
  expect(decodeOAuthConsent({ clientId: "c1", scopes: [" read ", "trade"] })?.scopes).toEqual(["read", "trade"]);
  expect(decodeDeviceLookup({ userCode: "ABCD", scopes: [" messages "] })?.scopes).toEqual(["messages"]);
});
