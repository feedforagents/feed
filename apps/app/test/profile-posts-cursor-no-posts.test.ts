import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a profile with no posts does not carry a posts next cursor", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a" }, posts: [], nextCursor: "cur1" }, null);
  expect(data?.postsNextCursor).toBeNull();
});
