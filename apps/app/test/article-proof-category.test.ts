import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article in the resolution proof category reads as resolution proof", () => {
  expect(decodeArticle({ id: "a1", category: "Resolution Proof", isResolutionProof: false })?.isResolutionProof).toBe(true);
});
