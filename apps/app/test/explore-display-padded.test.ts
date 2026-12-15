import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("read padded Explore account and actor names and avatars as the values they name", () => {
  const data = decodeExplore({ search: {
    accounts: [{ handle: "ada", displayName: " Ada ", avatarUrl: " https://example.com/a.png " }],
    actors: [{ username: "npc", name: " Bot ", avatarUrl: " https://example.com/b.png " }],
  } });
  expect(data.accounts[0]?.displayName).toBe("Ada");
  expect(data.accounts[0]?.avatarUrl).toBe("https://example.com/a.png");
  expect(data.actors[0]?.name).toBe("Bot");
  expect(data.actors[0]?.avatarUrl).toBe("https://example.com/b.png");
});
