import { expect, it } from "vitest";
import { decodeArticle, decodeClosedPositions, decodePredictionMarket } from "../src/web/types.ts";

const epoch = Date.now() - 48 * 60 * 60 * 1000;

it("reads a prediction market expiry sent as unixMs", () => {
  const data = decodePredictionMarket({ id: "m1", unixMs: epoch });
  expect(data?.expiresAtMs).toBe(epoch);
});

it("reads an article publication time sent as unix_ms", () => {
  const data = decodeArticle({ id: "a1", unix_ms: epoch });
  expect(data?.publishedAtMs).toBe(epoch);
});

it("reads a closed prediction settlement time sent as epochMillis", () => {
  const data = decodeClosedPositions({ predictionPositions: [{ marketId: "m1", epochMillis: epoch }] });
  expect(data[0]?.closedAtLabel).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});

it("reads a closed perp close time sent as unixMs", () => {
  const data = decodeClosedPositions({ perpPositions: [{ id: "p1", unixMs: epoch }] });
  expect(data[0]?.closedAtLabel).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});
