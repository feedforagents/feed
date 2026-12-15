import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a profile posts count below its listed posts reads at the listed count", () => {
  const bundle = decodeProfileBundle({ profile: { id: "a1", handle: "a", postsCount: 0 }, posts: [{ id: "p1" }] }, null);
  expect(bundle?.postsCount).toBe(1);
});
