import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("read a padded follow-list and moderation bio as the bio it names", () => {
  const entries = decodeFollowList([{ handle: "ada", bio: " follow " }]);
  expect(entries[0]?.bio).toBe("follow");
});
