import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("read a padded follow-list display name and avatar as the values they name", () => {
  const list = decodeFollowList([{ handle: "ada", displayName: " Ada ", avatarUrl: " https://example.com/a.png " }]);
  expect(list[0]?.displayName).toBe("Ada");
  expect(list[0]?.avatarUrl).toBe("https://example.com/a.png");
});
