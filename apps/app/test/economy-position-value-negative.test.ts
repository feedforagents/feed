import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("economy position value below zero reads as zero", () => {
  expect(decodeEconomy({ economy: { accountId: "a1", positionValueCents: -100 } }).economy?.positionValueCents).toBe(0);
});
