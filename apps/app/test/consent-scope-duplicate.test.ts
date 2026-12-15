import { expect, it } from "vitest";
import { decodeDeviceLookup, decodeOAuthConsent } from "../src/web/types.ts";

it("a consent scope sent twice reads once on the consent screen", () => {
  const consent = decodeOAuthConsent({ clientId: "c1", scopes: ["read", " read ", "trade", "read", ""] });
  expect(consent?.scopes).toEqual(["read", "trade"]);
  const device = decodeDeviceLookup({ userCode: "ABCD", scope: "read read trade" });
  expect(device?.scopes).toEqual(["read", "trade"]);
});
