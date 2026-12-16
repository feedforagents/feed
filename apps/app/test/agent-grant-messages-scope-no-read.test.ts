import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("an agent grant with no read scope does not carry the messages scope", () => {
  const data = decodeAgentGrant({ grantId: "g1", clientName: "Claude", scopes: ["messages"] });
  expect(data?.scopes.messages).toBe(false);
});
