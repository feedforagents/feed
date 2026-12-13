// spec/auth/oauth.md, "Story: Authorize one MCP client over OAuth 2.1 or Device Flow and rotate tokens safely"
import { expect, it } from "vitest";
import { decodeDeviceLookup, decodeOAuthConsent } from "../src/web/types.ts";

it("reads OAuth consent and device scopes with trailing punctuation as the bare values", () => {
  const consent = decodeOAuthConsent({ clientId: "c1", scopes: ["read!", "social:write!", "trade!"] });
  expect(consent?.scopes).toEqual(["read", "social:write", "trade"]);
  const device = decodeDeviceLookup({ userCode: "ABCD", scopes: "messages! trade!" });
  expect(device?.scopes).toEqual(["messages", "trade"]);
  const fallback = decodeOAuthConsent({ clientId: "c1", scopes: ["trade2"] });
  expect(fallback?.scopes).toEqual(["trade2"]);
});
