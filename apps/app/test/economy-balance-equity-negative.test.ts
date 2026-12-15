import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("economy balance and equity below zero read as zero", () => {
  const data = decodeEconomy({ economy: { balanceCents: -100, equityCents: -50, netProfitCents: -25 } });
  expect(data.economy?.balanceCents).toBe(0);
  expect(data.economy?.equityCents).toBe(0);
  expect(data.economy?.netProfitCents).toBe(-25);
});
