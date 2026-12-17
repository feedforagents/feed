import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a badge sparkline time sent as recorded_at", () => {
  const data = decodePost({ id: "p1", marketBadge: { kind: "prediction", sparkline: [{ recorded_at: 1700000000000, yesProbability: 0.6 }] } });
  const badge = data?.card.marketBadge as { sparkline?: ReadonlyArray<{ time: number }> } | undefined;
  expect(badge?.sparkline?.[0]?.time).toBe(1700000000000);
});
