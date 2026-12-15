import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("read padded agent grant connected and last-used times as the times they name", () => {
  const grant = decodeAgentGrant({ grantId: "g1", clientName: "Cursor", connectedAt: " 2026-12-01 ", lastUsedAt: " 2026-12-02 " });
  expect(grant?.connectedAt).toBe("2026-12-01");
  expect(grant?.lastUsedAt).toBe("2026-12-02");
});
