import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore actor does not carry a description", () => {
  const data = decodeExplore({ search: { actors: [{ username: "bot", description: "hello" }] } });
  expect(data.actors[0]?.description).toBe("");
});
