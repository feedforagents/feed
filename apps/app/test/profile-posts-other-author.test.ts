import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a profile does not list another author post as its own post", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a" }, posts: [{ id: "p1", authorId: "u2", authorHandle: "b", content: "x" }] }, null);
  expect(data?.posts).toHaveLength(0);
});
