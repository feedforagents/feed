import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("economy equity with none sent reads as balance plus positions", () => {
  expect(decodeEconomy({ economy: { balanceCents: 5000, positionValueCents: 2000 } }).economy?.equityCents).toBe(7000);
});
