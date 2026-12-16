import { expect, it } from "vitest";
import { decodeModerationList } from "../src/web/types.ts";

it("a moderation entry does not carry an avatar", () => {
  const data = decodeModerationList([{ handle: "alice", avatarUrl: "a.png" }]);
  expect(data[0]?.avatarUrl).toBeNull();
});
