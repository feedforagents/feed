import { expect, it } from "vitest";
import { decodeArticles } from "../src/web/types.ts";

it("an article sent twice reads once in the article list", () => {
  const rows = decodeArticles([
    { id: "a1", title: "First" },
    { id: "a1", title: "First again" },
    { id: "a2", title: "Other" },
  ]);
  expect(rows.map((r) => r.id)).toEqual(["a1", "a2"]);
  expect(rows[0]?.title).toBe("First");
});
