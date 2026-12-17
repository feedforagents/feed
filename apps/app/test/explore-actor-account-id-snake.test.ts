import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore actor id sent as account_id", () => {
  const data = decodeExplore({ search: { actors: [{ username: "ada", account_id: "a1" }] } });
  expect(data.actors[0]?.id).toBe("a1");
});
