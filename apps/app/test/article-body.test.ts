import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article does not carry a body", () => {
  const data = decodeArticle({ id: "a-1", body: "Secret" });
  expect(data?.body).toBe("");
});
