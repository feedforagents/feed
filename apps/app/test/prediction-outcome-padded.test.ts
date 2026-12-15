import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("read a padded prediction outcome as the outcome it names", () => {
  const market = decodePredictionMarket({ id: "m1", question: "q", resolvedOutcome: " yes " });
  expect(market?.card.resolvedOutcome).toBe("YES");
});
