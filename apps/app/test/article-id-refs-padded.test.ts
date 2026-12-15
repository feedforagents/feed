import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("read padded article ids and ticker as the bare values", () => {
  const article = decodeArticle({
    id: " a1 ",
    authorOrgId: " org1 ",
    ticker: " ACME ",
    relatedMarketId: " m1 ",
    title: "Dispatch",
  });
  expect(article?.id).toBe("a1");
  expect(article?.authorOrgId).toBe("org1");
  expect(article?.ticker).toBe("ACME");
  expect(article?.relatedMarketId).toBe("m1");
});
