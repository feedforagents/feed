import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("reads an agent grant social write scope sent as social_write", () => {
  const data = decodeAgentGrant({ grantId: "g1", clientName: "Agent", scopes: { social_write: true } });
  expect(data?.scopes.socialWrite).toBe(true);
});
