import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore actor parody flag sent as is_parody", () => {
  const data = decodeExplore({ search: { actors: [{ username: "alpha", is_parody: false }] } });
  expect(data.actors[0]?.isParody).toBe(false);
});
