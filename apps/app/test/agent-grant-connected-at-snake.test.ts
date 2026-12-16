import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("reads an agent grant connected time sent as connected_at", () => {
  const data = decodeAgentGrant({ grant_id: "g-1", client_name: "Alpha", connected_at: "2026-12-01" });
  expect(data?.connectedAt).toBe("2026-12-01");
});
