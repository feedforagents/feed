import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article does not carry a source", () => {
  const data = decodeArticle({ id: "a-1", source: "Secret Wire" });
  expect(data?.source).toBe("Feed Wire");
});
