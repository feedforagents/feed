// spec/markets/spotPerp.md, "Story: Open and close perpetuals up to 20x leverage"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { previewPerpOrder } from "../src/web/store-world.ts";
import { installDeferredFetchQueue, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer } from "./moderation-fixtures.ts";

function previewBody(entryPriceCents: number, liquidationPriceCents: number) {
  return {
    ticker: "SAMALT",
    side: "long",
    action: "open",
    collateralCents: 1000,
    sizeCents: 5000,
    leverage: 5,
    feeCents: 5,
    totalDebitCents: 1005,
    indexPriceCents: entryPriceCents,
    entryPriceCents,
    liquidationPriceCents,
    priceImpactBps: 10,
    fundingRateBps: 1,
  };
}

function seed() {
  setStoreState({
    viewer: aliceViewer,
    selectedMarketKind: "perp",
    selectedMarketId: "SAMALT",
    perpPreview: null,
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("perp preview arrival order", () => {
  it("keeps the newest preview when an older preview lands after it", async () => {
    seed();
    const queue = installDeferredFetchQueue();
    const first = previewPerpOrder("SAMALT", "long", 10, 5, "open");
    const second = previewPerpOrder("SAMALT", "long", 10, 5, "open");
    queue.resolveNewest("POST /api/markets/perp/preview", jsonResponse(previewBody(2000, 1600)));
    await second;
    expect(getStoreSnapshot().perpPreview?.entryPriceCents).toBe(2000);
    queue.resolveOldest("POST /api/markets/perp/preview", jsonResponse(previewBody(1000, 800)));
    await first;
    const s = getStoreSnapshot();
    expect(s.perpPreview?.entryPriceCents).toBe(2000);
    expect(s.perpPreview?.liquidationPriceCents).toBe(1600);
  });

  it("does not clear the newest preview when an older preview fails late", async () => {
    seed();
    const queue = installDeferredFetchQueue();
    const first = previewPerpOrder("SAMALT", "long", 10, 5, "open");
    const second = previewPerpOrder("SAMALT", "long", 10, 5, "open");
    queue.resolveNewest("POST /api/markets/perp/preview", jsonResponse(previewBody(2000, 1600)));
    await second;
    queue.resolveOldest("POST /api/markets/perp/preview", jsonResponse({ message: "preview unavailable" }, 500));
    await first;
    expect(getStoreSnapshot().perpPreview?.entryPriceCents).toBe(2000);
  });
});
