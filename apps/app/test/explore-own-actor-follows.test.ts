import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("your own actor in Explore does not read as followed by you", () => {
  const data = decodeExplore({ search: { actors: [{ id: "u1", username: "a", viewerFollows: true }] } }, "u1");
  expect(data.actors[0]?.viewerFollows).toBe(false);
});
