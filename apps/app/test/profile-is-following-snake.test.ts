import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile following flag sent as is_following", () => {
  const data = decodeProfileBundle({ profile: { id: "a1", handle: "h1", is_following: true } }, null);
  expect(data?.summary.isFollowing).toBe(true);
});
