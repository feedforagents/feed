import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore actor does not read as followed by you", () => {
  const data = decodeExplore({ search: { actors: [{ username: "bot", viewerFollows: true }] } });
  expect(data.actors[0]?.viewerFollows).toBe(false);
});
