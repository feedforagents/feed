import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("reads a viewer agent grant sent as agent_grant", () => {
  const data = decodeViewer({ account_id: "a1", handle: "h", agent_grant: { grant_id: "g1", client_name: "Claude" } });
  expect(data?.agentGrant?.grantId).toBe("g1");
});
