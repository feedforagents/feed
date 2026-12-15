import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a prediction position side price outside 0-10000 bps reads inside it", () => {
  const positions = decodePositions({ predictionPositions: [{ marketId: "m1", side: "yes", shares: 100, costBasisCents: 50, yesPriceBps: 12000 }] });
  expect(positions[0]?.row.markLabel).toBe("100%");
  expect(positions[0]?.markPriceCents).toBe(99);
});
