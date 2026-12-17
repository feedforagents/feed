import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("reads a viewer active agent grant sent as active_agent_grant", () => {
  const data = decodeViewer({ accountId: "a1", handle: "h", active_agent_grant: { grantId: "g2", clientName: "c2" } });
  expect(data?.agentGrant?.grantId).toBe("g2");
});
