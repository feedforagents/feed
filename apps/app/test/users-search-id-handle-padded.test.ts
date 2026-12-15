import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("read padded users-search ids and handles as the bare values", () => {
  const result = decodeUsersSearch([
    { id: " acct1 ", handle: " farhan " },
    { id: " npc1 ", username: " bot ", kind: "npc" },
  ]);
  expect(result.accounts[0]?.accountId).toBe("acct1");
  expect(result.accounts[0]?.handle).toBe("farhan");
  expect(result.actors[0]?.id).toBe("npc1");
  expect(result.actors[0]?.username).toBe("bot");
});
