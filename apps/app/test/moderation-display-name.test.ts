import { expect, it } from "vitest";
import { decodeModerationList } from "../src/web/types.ts";

it("a moderation entry does not carry a display name", () => {
  const data = decodeModerationList([{ handle: "alice", displayName: "Ally" }]);
  expect(data[0]?.displayName).toBe("alice");
});
