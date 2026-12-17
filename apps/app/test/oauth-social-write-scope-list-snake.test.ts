import { expect, it } from "vitest";
import { decodeOAuthConsent } from "../src/web/types.ts";

it("reads an oauth social write scope sent as social_write in a scope list", () => {
  const data = decodeOAuthConsent({ clientId: "c1", scopes: ["social_write"] });
  expect(data?.scopes).toContain("social:write");
  const text = decodeOAuthConsent({ clientId: "c1", scopes: "read social_write" });
  expect(text?.scopes).toContain("social:write");
});
