import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("read a padded users-search name, bio and avatar as the values they name", () => {
  const found = decodeUsersSearch([{ handle: "ada", displayName: " Ada ", bio: " hello ", avatarUrl: " https://example.com/a.png " }]);
  expect(found.accounts[0]?.displayName).toBe("Ada");
  expect(found.accounts[0]?.bio).toBe("hello");
  expect(found.accounts[0]?.avatarUrl).toBe("https://example.com/a.png");
});
