import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("an agent grant with no read scope does not carry the trade scope", () => {
  const data = decodeAgentGrant({ grantId: "g1", clientName: "x", scopes: ["trade"] });
  expect(data?.scopes.trade).toBe(false);
});
