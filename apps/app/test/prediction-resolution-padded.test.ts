import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("read a padded prediction resolution proof and article id as the values they name", () => {
  const m = decodePredictionMarket({ id: "m1", resolutionProof: " proof ", resolutionArticleId: " a1 " });
  expect(m?.resolutionProof).toBe("proof");
  expect(m?.resolutionArticleId).toBe("a1");
});
