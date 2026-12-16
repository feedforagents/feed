import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("an admin user row in social mode does not carry a balance", () => {
  const data = decodeAdminUsers([{ accountId: "u1", handle: "a", uiMode: "social", balanceCents: 500 }]);
  expect(data[0]?.balanceCents).toBe(0);
});
