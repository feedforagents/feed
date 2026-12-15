import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("read padded article org and related market ids as the bare ids", () => {
  const article = decodeArticle({ id: "a1", authorOrgId: " org1 ", relatedMarketId: " m1 " });
  expect(article?.authorOrgId).toBe("org1");
  expect(article?.relatedMarketId).toBe("m1");
});
