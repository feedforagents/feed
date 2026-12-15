import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a profile post count below its listed posts reads at the listed count", () => {
  const bundle = decodeProfileBundle({ profile: { id: "u1", handle: "a", postsCount: 1 }, posts: [{ id: "p1" }, { id: "p2" }, { id: "p3" }] }, null);
  expect(bundle?.postsCount).toBe(3);
});
