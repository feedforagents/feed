import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("read a padded prediction question and description as the text they name", () => {
  const market = decodePredictionMarket({ id: "m1", question: " Will it? ", description: " Details " });
  expect(market?.card.question).toBe("Will it?");
  expect(market?.description).toBe("Details");
});
