import { expect, it } from "vitest";
import { decodeModerationList } from "../src/web/types.ts";

it("read a padded moderation display name and avatar as the values they name", () => {
  const list = decodeModerationList([{ handle: "ada", displayName: " Ada ", avatarUrl: " https://example.com/a.png " }]);
  expect(list[0]?.displayName).toBe("Ada");
  expect(list[0]?.avatarUrl).toBe("https://example.com/a.png");
});
