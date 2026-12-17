import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("reads an agent grant social write scope sent as social_write in a scope list", () => {
  const data = decodeAgentGrant({ grantId: "g1", clientName: "Hermes", scopes: ["social_write"] });
  expect(data?.scopes.socialWrite).toBe(true);
  const text = decodeAgentGrant({ grantId: "g1", clientName: "Hermes", scopes: "read social_write" });
  expect(text?.scopes.socialWrite).toBe(true);
});
