import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("read agent grant connected and last-used times sent as ISO timestamps", () => {
  const grant = decodeAgentGrant({ grantId: "g1", clientName: "Claude", connectedAt: "2023-11-14T22:13:20.000Z", lastUsedAt: "2023-11-14T22:13:20.000Z" });
  expect(grant?.connectedAt).toMatch(/^2023-11-1[45]$/u);
  expect(grant?.lastUsedAt).toMatch(/^2023-11-1[45]$/u);
});
