import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("reads an article source org sent as author_org_name", () => {
  const data = decodeArticle({ id: "a-1", author_org_name: "Alpha Org" });
  expect(data?.source).toBe("Alpha Org");
});
