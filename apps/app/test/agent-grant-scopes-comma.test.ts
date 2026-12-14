import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("comma-separated agent grant scopes read as the scopes they name", () => {
  const fromString = decodeAgentGrant({ grantId: "g1", clientName: "Claude", scopes: "read,trade messages" });
  expect(fromString?.scopes).toEqual({ read: true, socialWrite: false, messages: true, trade: true });
  const fromList = decodeAgentGrant({ grantId: "g2", clientName: "Claude", scopes: ["read,trade", "messages"] });
  expect(fromList?.scopes).toEqual({ read: true, socialWrite: false, messages: true, trade: true });
});
