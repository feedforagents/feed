import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("economy fees paid below zero read as zero and a grant below zero as the default grant", () => {
  const data = decodeEconomy({ economy: { accountId: "a1", totalFeesPaidCents: -50, startingGrantCents: -100 } });
  expect(data.economy?.totalFeesPaidCents).toBe(0);
  expect(data.economy?.startingGrantCents).toBe(10000);
});
