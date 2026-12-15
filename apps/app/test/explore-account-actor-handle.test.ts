import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore actor with an account handle does not read twice in search", () => {
  const data = decodeExplore({ search: { accounts: [{ accountId: "u1", handle: "a" }], actors: [{ id: "n1", username: "a" }] } });
  expect(data.accounts).toHaveLength(1);
  expect(data.actors).toHaveLength(0);
});
