import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article does not carry a summary", () => {
  const data = decodeArticle({ id: "a-1", summary: "Secret" });
  expect(data?.summary).toBe("");
});
