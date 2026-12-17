import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("reads a viewer active grant sent as active_grant", () => {
  const data = decodeViewer({ accountId: "a1", handle: "h", active_grant: { grantId: "g1", clientName: "c1" } });
  expect(data?.agentGrant?.grantId).toBe("g1");
});
