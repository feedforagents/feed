import { expect, it } from "vitest";
import { decodePerpMarket, decodePredictionMarket } from "../src/web/types.ts";

it("read a padded prediction market id and perp ticker as the bare values", () => {
  const prediction = decodePredictionMarket({ id: " m1 ", question: "Q?", resolutionArticleId: " a1 " });
  expect(prediction?.card.id).toBe("m1");
  expect(prediction?.resolutionArticleId).toBe("a1");
  const perp = decodePerpMarket({ ticker: " ACME ", organizationId: " org1 " });
  expect(perp?.ticker).toBe("ACME");
  expect(perp?.card.id).toBe("ACME");
  expect(perp?.organizationId).toBe("org1");
});
