import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("an agent grant with no read scope does not carry the social-write scope", () => {
  const data = decodeAgentGrant({ grantId: "g1", clientName: "Claude", scopes: ["social:write"] });
  expect(data?.scopes.socialWrite).toBe(false);
});
