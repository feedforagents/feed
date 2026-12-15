import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("economy net profit with none sent reads as equity minus the starting grant", () => {
  expect(decodeEconomy({ economy: { equityCents: 15000, startingGrantCents: 10000 } }).economy?.netProfitCents).toBe(5000);
});
