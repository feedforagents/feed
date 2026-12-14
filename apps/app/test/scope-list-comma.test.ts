import { expect, it } from "vitest";
import { decodeDeviceLookup, decodeOAuthConsent } from "../src/web/types.ts";

it("comma-separated consent scopes read as the scopes they name", () => {
  const consent = decodeOAuthConsent({ clientId: "c1", scopes: "read,trade messages,read" });
  expect(consent?.scopes).toEqual(["read", "trade", "messages"]);
  const device = decodeDeviceLookup({ userCode: "ABCD", scopes: ["read, trade", "trade"] });
  expect(device?.scopes).toEqual(["read", "trade"]);
  const empty = decodeOAuthConsent({ clientId: "c1", scopes: "" });
  expect(empty?.scopes).toEqual([]);
});
