import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a perp position leverage below its size over margin reads at that ratio", () => {
  const positions = decodePositions({ perpPositions: [{ id: "p1", ticker: "X", sizeCents: 5000, marginCents: 1000, leverage: 1 }] });
  expect(positions[0]?.leverage).toBe(5);
});
