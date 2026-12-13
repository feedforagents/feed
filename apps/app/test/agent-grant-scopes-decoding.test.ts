// spec/auth/agentGrant.md, "Story: Connect at most one agent per account with clear attribution"
import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("reads agent-grant scopes with trailing punctuation as the bare values", () => {
  const grant = decodeAgentGrant({ grantId: "g1", clientName: "Claude", scopes: ["read!", "social:write!", "trade!"] });
  expect(grant?.scopes).toEqual({ read: true, socialWrite: true, messages: false, trade: true });
  const spaced = decodeAgentGrant({ grantId: "g1", clientName: "Claude", scopes: "messages! trade!" });
  expect(spaced?.scopes.messages).toBe(true);
  expect(spaced?.scopes.trade).toBe(true);
  const colon = decodeAgentGrant({ grantId: "g1", clientName: "Claude", scopes: ["trade:", "social:write:", " messages! "] });
  expect(colon?.scopes).toEqual({ read: false, socialWrite: true, messages: true, trade: true });
  const colonSpaced = decodeAgentGrant({ grantId: "g1", clientName: "Claude", scopes: "trade: social:write:" });
  expect(colonSpaced?.scopes.trade).toBe(true);
  expect(colonSpaced?.scopes.socialWrite).toBe(true);
  const fallback = decodeAgentGrant({ grantId: "g1", clientName: "Claude", scopes: ["trade2"] });
  expect(fallback?.scopes.trade).toBe(false);
});
