import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("reads an agent grant last used time sent as last_used_at", () => {
  const data = decodeAgentGrant({ grant_id: "g-1", client_name: "Alpha", last_used_at: "2026-12-01" });
  expect(data?.lastUsedAt).toBe("2026-12-01");
});
