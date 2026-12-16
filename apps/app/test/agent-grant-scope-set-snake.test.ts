import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("reads agent grant scopes sent as scope_set", () => {
  const data = decodeAgentGrant({ grant_id: "g-1", client_name: "Alpha", scope_set: "read trade" });
  expect(data?.scopes.trade).toBe(true);
});
