import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a perp position size below margin times leverage reads at their product", () => {
  const positions = decodePositions({ perpPositions: [{ id: "p1", ticker: "X", sizeCents: 100, marginCents: 1000, leverage: 5 }] });
  expect(positions[0]?.sizeCents).toBe(5000);
});
