import { expect, it } from "vitest";
import { decodeClosedPositions, decodeDeviceLookup, decodeOAuthConsent, decodePositions } from "../src/web/types.ts";

it("reads OAuth consent scopes sent as scopeItems", () => {
  const data = decodeOAuthConsent({ clientId: "c1", scopeItems: ["read"] });
  expect(data?.scopes).toEqual(["read"]);
});

it("reads device lookup scopes sent as scopeItems", () => {
  const data = decodeDeviceLookup({ userCode: "ABCD", scopeItems: ["trade"] });
  expect(data?.scopes).toEqual(["trade"]);
});

it("reads prediction positions sent as predictionPositionItems", () => {
  const data = decodePositions({ predictionPositionItems: [{ marketId: "m1", shares: 100 }] });
  expect(data[0]?.marketId).toBe("m1");
});

it("reads perp positions sent as perpPositionItems", () => {
  const data = decodePositions({ perpPositionItems: [{ id: "p1", ticker: "BTC" }] });
  expect(data[0]?.marketId).toBe("BTC");
});

it("reads closed prediction positions sent as predictionPositionItems", () => {
  const data = decodeClosedPositions({ predictionPositionItems: [{ marketId: "m2", side: "yes" }] });
  expect(data[0]?.kind).toBe("prediction");
});

it("reads closed perp positions sent as perpPositionItems", () => {
  const data = decodeClosedPositions({ perpPositionItems: [{ id: "p2", ticker: "ETH" }] });
  expect(data[0]?.kind).toBe("perp");
});
