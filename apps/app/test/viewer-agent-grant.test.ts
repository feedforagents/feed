import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer does not carry an agent grant", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", agentGrant: { grantId: "g-1", clientName: "Secret" } });
  expect(data?.agentGrant).toBeNull());
});
