import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer in social mode does not carry an agent grant", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", uiMode: "social", agentGrant: { grantId: "g1", clientName: "Claude" } });
  expect(data?.agentGrant).toBeNull();
});
