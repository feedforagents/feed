import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("an agent grant connected or last-used time below zero does not read as just now", () => {
  const grant = decodeAgentGrant({ grantId: "g1", clientName: "Claude", createdAt: -1, lastUsedAt: -1 });
  expect(grant?.connectedAt).toBe("");
  expect(grant?.lastUsedAt).toBe("");
});
