// spec/markets/spotPerp.md, "Story: Open and close perpetuals up to 20x leverage"
import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("reads position status with trailing punctuation as the bare status", () => {
  const perp = decodePositions({ perpPositions: [{ id: "p1", ticker: "ACME", side: "long", status: "open!" }] });
  expect(perp[0]?.isClosed).toBe(false);
  expect(perp[0]?.marketStatus).toBe("open");
  const pred = decodePositions({ predictionPositions: [{ marketId: "m1", side: "yes", shares: 100, marketStatus: "open!" }] });
  expect(pred[0]?.marketStatus).toBe("open");
  const fallback = decodePositions({ perpPositions: [{ id: "p1", ticker: "ACME", side: "long", status: "open2" }] });
  expect(fallback[0]?.isClosed).toBe(true);
});

it("reads position status with trailing punctuation as the bare status (trailing underscore)", () => {
  const perp = decodePositions({ perpPositions: [{ id: "p1", ticker: "ACME", side: "long", status: "open_" }] });
  expect(perp[0]?.isClosed).toBe(false);
  expect(perp[0]?.marketStatus).toBe("open");
  const pred = decodePositions({ predictionPositions: [{ marketId: "m1", side: "yes", shares: 100, marketStatus: "open_" }] });
  expect(pred[0]?.marketStatus).toBe("open");
  const fallback = decodePositions({ perpPositions: [{ id: "p1", ticker: "ACME", side: "long", status: "open2" }] });
  expect(fallback[0]?.isClosed).toBe(true);
});
