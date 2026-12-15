import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("read agent grant connected and last-used times in seconds as milliseconds", () => {
  const grant = decodeAgentGrant({
    grantId: "g1",
    clientName: "Claude",
    createdAt: 1_700_000_000,
    lastUsedAt: 1_700_000_000,
  });
  expect(grant?.connectedAt).toMatch(/^2023-11-1[45]$/u);
  expect(grant?.lastUsedAt).toMatch(/^2023-11-1[45]$/u);
});
