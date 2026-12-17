import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore actor name sent as display_name", () => {
  const data = decodeExplore({ search: { actors: [{ username: "ada", display_name: "Ada" }] } });
  expect(data.actors[0]?.name).toBe("Ada");
});
