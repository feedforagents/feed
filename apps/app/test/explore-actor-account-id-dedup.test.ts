import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore actor with an account id does not read twice in search", () => {
  const data = decodeExplore({ search: { accounts: [{ accountId: "u1", handle: "alice" }], actors: [{ id: "u1", username: "alice-npc" }] } });
  expect(data.actors).toHaveLength(0);
});
