import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore actor does not carry an avatar", () => {
  const data = decodeExplore({ search: { actors: [{ username: "bot", avatarUrl: "a.png" }] } });
  expect(data.actors[0]?.avatarUrl).toBeNull();
});
