import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("economy equity below balance plus positions reads at their sum", () => {
  expect(decodeEconomy({ economy: { balanceCents: 5000, positionValueCents: 2000, equityCents: 100 } }).economy?.equityCents).toBe(7000);
});
