import { expect, it } from "vitest";
import { decodeModerationList } from "../src/web/types.ts";

it("a moderated account sent twice reads once in the moderation list", () => {
  const entries = decodeModerationList([
    { id: "u1", handle: "bad" },
    { id: "u1", handle: "bad" },
    { id: "u2", handle: "other" },
  ]);
  expect(entries.map((e) => e.handle)).toEqual(["bad", "other"]);
});
