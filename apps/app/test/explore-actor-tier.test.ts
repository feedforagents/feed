import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore actor does not carry a tier", () => {
  const data = decodeExplore({ search: { actors: [{ username: "bot", tier: "S" }] } });
  expect(data.actors[0]?.tier).toBe("NPC");
});
