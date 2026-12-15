import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore search tag sent twice reads once", () => {
  expect(decodeExplore({ search: { tags: ["#ai", "#AI"] } }).tags).toHaveLength(1);
});
