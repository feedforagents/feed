import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore actor reads as parody", () => {
  const data = decodeExplore({ search: { actors: [{ username: "npc1", isParody: false }] } });
  expect(data.actors[0]?.isParody).toBe(true);
});
