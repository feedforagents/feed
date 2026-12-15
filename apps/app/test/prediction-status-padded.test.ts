import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("read a padded prediction market status as the status it names", () => {
  expect(decodePredictionMarket({ id: "m1", status: " open " })?.card.phase).toBe("Trading");
  expect(decodePredictionMarket({ id: "m1", status: " resolved " })?.card.phase).toBe("Resolved");
  expect(decodePredictionMarket({ id: "m1", status: "open" })?.card.phase).toBe("Trading");
});
