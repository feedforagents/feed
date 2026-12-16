import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article with no related market does not read as a resolution proof", () => {
  const data = decodeArticle({ id: "a1", isResolutionProof: true });
  expect(data?.isResolutionProof).toBe(false);
});
