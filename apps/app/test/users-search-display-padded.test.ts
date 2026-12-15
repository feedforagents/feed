import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("read padded users-search names and avatars as the values they name", () => {
  const r = decodeUsersSearch([
    { handle: "ada", displayName: " Ada ", avatarUrl: " https://example.com/a.png " },
    { handle: "npc", isNpc: true, displayName: " Bot ", avatarUrl: " https://example.com/b.png " },
  ]);
  expect(r.accounts[0]?.displayName).toBe("Ada");
  expect(r.accounts[0]?.avatarUrl).toBe("https://example.com/a.png");
  expect(r.actors[0]?.name).toBe("Bot");
  expect(r.actors[0]?.avatarUrl).toBe("https://example.com/b.png");
});
