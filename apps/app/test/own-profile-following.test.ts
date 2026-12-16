import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("your own profile does not read as following yourself", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a", viewerFollows: true }, posts: [] }, "u1");
  expect(data?.summary.isFollowing).toBe(false);
});
