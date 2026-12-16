import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article does not carry a title", () => {
  const data = decodeArticle({ id: "a-1", title: "Secret" });
  expect(data?.title).toBe("Dispatch");
});
