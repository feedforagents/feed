import { expect, it } from "vitest";
import { decodeModerationList } from "../src/web/types.ts";

it("a moderation entry does not carry a bio", () => {
  const data = decodeModerationList([{ handle: "alice", bio: "hello" }]);
  expect(data[0]?.bio).toBe("");
});
