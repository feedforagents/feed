import { expect, it } from "vitest";
import { toPredictionStatus } from "../src/web/screens/markets-status.ts";

it("read a padded markets screen status as the status it names", () => {
  expect(toPredictionStatus(" resolved ")).toBe("resolved");
  expect(toPredictionStatus(" cancelled ")).toBe("cancelled");
  expect(toPredictionStatus("open")).toBe("active");
});
