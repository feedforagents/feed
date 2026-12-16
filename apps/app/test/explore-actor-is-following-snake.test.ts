import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore actor following flag sent as is_following", () => {
  const data = decodeExplore({ search: { actors: [{ username: "alpha", is_following: true }] } });
  expect(data.actors[0]?.viewerFollows).toBe(true);
});
