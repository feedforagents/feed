import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a perp position leverage that is not positive reads as 1x and negative size or margin as zero", () => {
  const positions = decodePositions({ perpPositions: [{ ticker: "BTC", leverage: 0, sizeCents: -100, marginCents: -50 }] });
  expect(positions[0]?.leverage).toBe(1);
  expect(positions[0]?.sizeCents).toBe(0);
  expect(positions[0]?.marginCents).toBe(0);
});
