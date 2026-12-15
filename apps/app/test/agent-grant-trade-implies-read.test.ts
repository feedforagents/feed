import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("an agent grant that can trade also reads as able to read", () => {
  expect(decodeAgentGrant({ grantId: "g1", clientName: "c", scopes: ["trade"] })?.scopes.read).toBe(true);
});
