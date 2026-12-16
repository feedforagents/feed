import { expect, it } from "vitest";
import { decodeModerationList } from "../src/web/types.ts";

it("a moderation entry does not carry an id beyond its handle", () => {
  const data = decodeModerationList([{ handle: "alice", id: "acct-1" }]);
  expect(data[0]?.id).toBe("alice");
});
