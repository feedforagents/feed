import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article that is not a resolution proof does not read in that category", () => {
  const data = decodeArticle({ id: "a1", isResolutionProof: false, category: "Resolution Proof" });
  expect(data?.category).toBeUndefined();
});
