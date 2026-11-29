// spec/markets/prediction.md, "Story: Open and trade a prediction market"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { submitPredictionOrder } from "../src/web/store-world.ts";
import { installDeferredFetchQueue, jsonResponse, marketsResponse } from "./deferred-fetch.ts";
import { aliceViewer } from "./moderation-fixtures.ts";

const bobViewer = { ...aliceViewer, accountId: "bob", handle: "bob", displayName: "Bob Player", balanceCents: 4200 };

function seedTrade(): void {
  setStoreState({
    viewer: aliceViewer,
    positions: [],
    predictions: [],
    perps: [],
    tradeLoading: false,
    tradeError: null,
    marketsLoading: false,
    statusMessage: null,
    errorMessage: null,
    toasts: [],
    walletView: false,
    route: "Markets",
    selectedMarketKind: "prediction",
    selectedMarketId: "pred-a",
  });
}

function switchToBob(): void {
  setStoreState({
    viewer: bobViewer,
    positions: [],
    statusMessage: null,
    errorMessage: null,
    toasts: [],
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("trade completion after an account switch", () => {
  it('keeps the new account balance when the previous account trade lands after the switch (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
    seedTrade();
    const queue = installDeferredFetchQueue();
    const trade = submitPredictionOrder("pred-a", "Buy", "yes", 25);
    switchToBob();
    queue.resolveOldest("POST /api/markets/predictions/pred-a/buy", jsonResponse({ balanceAfterCents: 7500 }));
    await vi.waitFor(() => expect(getStoreSnapshot().marketsLoading).toBe(true));
    queue.resolveOldest("GET /api/markets", marketsResponse(200));
    const ok = await trade;

    const s = getStoreSnapshot();
    expect({
      ok,
      balance: s.viewer?.balanceCents,
      status: s.statusMessage,
      tradeLoading: s.tradeLoading,
    }).toEqual({
      ok: true,
      balance: 4200,
      status: null,
      tradeLoading: false,
    });
  });

  it('does not show the previous account trade failure to the new account (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
    seedTrade();
    const queue = installDeferredFetchQueue();
    const trade = submitPredictionOrder("pred-a", "Buy", "yes", 25);
    switchToBob();
    queue.resolveOldest(
      "POST /api/markets/predictions/pred-a/buy",
      jsonResponse({ message: "Market closed for trading" }, 400),
    );
    const ok = await trade;

    const s = getStoreSnapshot();
    expect({
      ok,
      balance: s.viewer?.balanceCents,
      error: s.errorMessage,
      tradeError: s.tradeError,
      tradeLoading: s.tradeLoading,
    }).toEqual({
      ok: false,
      balance: 4200,
      error: null,
      tradeError: null,
      tradeLoading: false,
    });
  });

  it('still applies the trade result when the account did not switch (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
    seedTrade();
    const queue = installDeferredFetchQueue();
    const trade = submitPredictionOrder("pred-a", "Buy", "yes", 25);
    queue.resolveOldest("POST /api/markets/predictions/pred-a/buy", jsonResponse({ balanceAfterCents: 7500 }));
    await vi.waitFor(() => expect(getStoreSnapshot().marketsLoading).toBe(true));
    queue.resolveOldest("GET /api/markets", marketsResponse(200));
    const ok = await trade;

    const s = getStoreSnapshot();
    expect({
      ok,
      balance: s.viewer?.balanceCents,
      status: s.statusMessage,
    }).toEqual({
      ok: true,
      balance: 7500,
      status: "Buy YES executed.",
    });
  });
});
