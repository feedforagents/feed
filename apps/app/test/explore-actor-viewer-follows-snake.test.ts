import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore actor following flag sent as viewer_follows", () => {
  const data = decodeExplore({ search: { actors: [{ username: "alpha", viewer_follows: true }] } });
  expect(data.actors[0]?.viewerFollows).toBe(true);
});
