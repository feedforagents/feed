import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article with no organization does not read with an organization source name", () => {
  const data = decodeArticle({ id: "a1", authorOrgName: "Acme" });
  expect(data?.source).toBe("Feed Wire");
});
