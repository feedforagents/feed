import { expect, it } from "vitest";
import { decodeModerationList } from "../src/web/types.ts";

it("reads a moderation display name sent as display_name", () => {
  const data = decodeModerationList([{ handle: "alpha", display_name: "Alpha One" }]);
  expect(data[0]?.displayName).toBe("Alpha One");
});
