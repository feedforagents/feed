import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore actor sent twice reads once", () => {
  const data = decodeExplore({ search: { actors: [{ username: "a", id: "a1" }, { username: "a", id: "a1" }] } });
  expect(data.actors).toHaveLength(1);
});
