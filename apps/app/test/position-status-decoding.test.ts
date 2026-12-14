// spec/markets/spotPerp.md, "Story: Open and close perpetuals up to 20x leverage"
import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("reads position status with trailing punctuation as the bare status", () => {
  for (const suffix of ["!", "_"]) {
    const perp = decodePositions({ perpPositions: [{ id: "p1", ticker: "ACME", side: "long", status: `open${suffix}` }] });
    expect(perp[0]?.isClosed).toBe(false);
    expect(perp[0]?.marketStatus).toBe("open");
    const pred = decodePositions({ predictionPositions: [{ marketId: "m1", side: "yes", shares: 100, marketStatus: `open${suffix}` }] });
    expect(pred[0]?.marketStatus).toBe("open");
    const fallback = decodePositions({ perpPositions: [{ id: "p1", ticker: "ACME", side: "long", status: "open2" }] });
    expect(fallback[0]?.isClosed).toBe(true);
  }
});
