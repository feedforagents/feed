import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a non-finite market badge odds or change is not read as a number", () => {
  const prediction = decodePost({ id: "p1", marketBadge: { kind: "prediction", yesPct: Number.NaN } });
  expect(prediction?.card.marketBadge).toMatchObject({ kind: "prediction", oddsPct: 50 });
  const perp = decodePost({ id: "p2", marketBadge: { kind: "perp", ticker: "ACME", changePct: Number.POSITIVE_INFINITY } });
  expect(perp?.card.marketBadge).not.toHaveProperty("changePct");
});
