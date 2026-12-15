import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("read a padded prediction description and question as the text they name", () => {
  const market = decodePredictionMarket({ id: "m1", description: " desc ", question: " Will it? " });
  expect(market?.description).toBe("desc");
  expect(market?.card.question).toBe("Will it?");
});
