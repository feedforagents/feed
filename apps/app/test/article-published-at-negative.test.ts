import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article published time below zero reads as no time", () => {
  expect(decodeArticle({ id: "a1", publishedAt: -1 })?.publishedAtMs).toBe(0);
});
