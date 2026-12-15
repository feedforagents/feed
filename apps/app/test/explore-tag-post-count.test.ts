import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore tag post count that is negative or fractional reads as a whole count", () => {
  const data = decodeExplore({ search: { tags: [{ tag: "a", postCount: -4 }, { tag: "b", postCount: 1.5 }] } });
  expect(data.tags[0]?.postCount).toBe(0);
  expect(data.tags[1]?.postCount).toBe(1);
});
