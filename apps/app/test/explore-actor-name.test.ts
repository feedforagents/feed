import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore actor does not carry a name", () => {
  const data = decodeExplore({ search: { actors: [{ username: "bot", name: "Botty" }] } });
  expect(data.actors[0]?.name).toBe("bot");
});
