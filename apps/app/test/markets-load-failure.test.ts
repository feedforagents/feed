// spec/markets/prediction.md, "Story: Open and trade a prediction market"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadMarkets, previewPerpOrder } from "../src/web/store-world.ts";
import { fetchRequest, installFetch, jsonResponse, marketsResponse, unexpectedResponse } from "./deferred-fetch.ts";

let marketsStatus = 200;

function installMarketsFetch(): void {
  marketsStatus = 200;
  installFetch((url, method) =>
    method === "GET" && url.pathname === "/api/markets"
      ? Promise.resolve(marketsResponse(marketsStatus))
      : unexpectedResponse(url, method));
}

function seedMarkets(): void {
  setStoreState({
    route: "Markets",
    marketsViewMode: "dashboard",
    predictions: [],
    perps: [],
    positions: [],
    marketsLoading: false,
    errorMessage: null,
    toasts: [],
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

type HeldPreview = { readonly body: Record<string, unknown>; readonly answer: (status?: number) => void };

function installPerpTerminal() {
  const fx = { markCents: 5500, previews: [] as HeldPreview[] };
  const fetchMock: typeof fetch = (input, init) => {
    const { url, method } = fetchRequest(input, init);
    if (method === "GET" && url.pathname === "/api/markets") {
      return Promise.resolve(jsonResponse({ predictions: [], perps: [{ ticker: "AI16Z", indexPriceCents: fx.markCents, markPriceCents: fx.markCents }] }));
    }
    if (method === "POST" && url.pathname === "/api/markets/perp/preview") {
      const body = JSON.parse(typeof init?.body === "string" ? init.body : "{}") as Record<string, unknown>;
      const markCents = fx.markCents;
      return new Promise<Response>((resolve) => {
        fx.previews.push({
          body,
          answer: (status = 200) => resolve(status === 200
            ? jsonResponse({ preview: { ...body, entryPriceCents: markCents + 275, liquidationPriceCents: markCents - 900 } })
            : jsonResponse({ message: "preview unavailable" }, status)),
        });
      });
    }
    if (url.pathname.endsWith("/history") || url.pathname.endsWith("/trades")) return Promise.resolve(jsonResponse([]));
    if (url.pathname === "/api/feed") return Promise.resolve(jsonResponse({ items: [], nextCursor: null }));
    return unexpectedResponse(url, method);
  };
  vi.stubGlobal("fetch", fetchMock);
  seedMarkets();
  setStoreState({ marketsViewMode: "terminal", selectedMarketKind: "perp", selectedMarketId: "AI16Z", perpPreview: null });
  return fx;
}

async function answerPreview(fx: ReturnType<typeof installPerpTerminal>, index: number, status?: number): Promise<void> {
  await vi.waitFor(() => expect(fx.previews.length).toBeGreaterThan(index));
  fx.previews[index]?.answer(status);
}

async function showQuote(fx: ReturnType<typeof installPerpTerminal>, marginPts: number, status?: number): Promise<void> {
  const index = fx.previews.length;
  const shown = previewPerpOrder("AI16Z", "short", marginPts, 3);
  await answerPreview(fx, index, status);
  await shown;
}

describe("markets load failure", () => {
  it('surfaces a failed markets load instead of an empty dashboard (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
    seedMarkets();
    installMarketsFetch();
    marketsStatus = 500;
    await loadMarkets();
    const s = getStoreSnapshot();
    expect(s.marketsLoading).toBe(false);
    expect(s.errorMessage).toBe("Markets unavailable");
  });

  it('keeps the loaded markets and surfaces the failure when a refresh fails (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
    seedMarkets();
    installMarketsFetch();
    await loadMarkets();
    expect(getStoreSnapshot().positions.map((p) => p.marketId)).toEqual(["pred-a"]);
    marketsStatus = 500;
    await loadMarkets();
    const s = getStoreSnapshot();
    expect(s.positions.map((p) => p.marketId)).toEqual(["pred-a"]);
    expect(s.errorMessage).toBe("Markets unavailable");
  });

  it('marks the dashboard load as failed when the first markets load fails (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
    seedMarkets();
    installMarketsFetch();
    marketsStatus = 500;
    await loadMarkets();
    const s = getStoreSnapshot();
    expect(s.marketsLoading).toBe(false);
    expect(s.marketsLoadFailed).toBe(true);
    marketsStatus = 200;
    await loadMarkets();
    expect(getStoreSnapshot().marketsLoadFailed).toBe(false);
  });

  it('does not mark the dashboard load as failed when a refresh fails over loaded markets (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
    seedMarkets();
    installMarketsFetch();
    await loadMarkets();
    expect(getStoreSnapshot().marketsLoadFailed).toBe(false);
    marketsStatus = 500;
    await loadMarkets();
    expect(getStoreSnapshot().marketsLoadFailed).toBe(false);
  });

  it('loads markets without an error notice when the load succeeds (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
    seedMarkets();
    installMarketsFetch();
    await loadMarkets();
    const s = getStoreSnapshot();
    expect(s.marketsLoading).toBe(false);
    expect(s.errorMessage).toBeNull();
    expect(s.positions.map((p) => p.marketId)).toEqual(["pred-a"]);
  });

  it('reprices the open perp quote when a markets refresh moves the mark (spec/markets/spotPerp.md, "Story: Open and close perpetuals up to 20x leverage")', async () => {
    const fx = installPerpTerminal();
    await loadMarkets();
    await showQuote(fx, 20);
    fx.markCents = 5225;
    await loadMarkets();
    await answerPreview(fx, 1);
    await vi.waitFor(() => expect(getStoreSnapshot().perpPreview?.entryPriceCents).toBe(5500));
    const quote = getStoreSnapshot().perpPreview;
    expect({ bodies: fx.previews.map((p) => p.body), quote: quote && { side: quote.side, collateralCents: quote.collateralCents, leverage: quote.leverage, liquidationPriceCents: quote.liquidationPriceCents } }).toEqual({
      bodies: [
        { ticker: "AI16Z", side: "short", collateralCents: 2000, collateralPts: 20, leverage: 3 },
        { ticker: "AI16Z", side: "short", collateralCents: 2000, collateralPts: 20, leverage: 3 },
      ],
      quote: { side: "short", collateralCents: 2000, leverage: 3, liquidationPriceCents: 4325 },
    });
  });

  it('keeps the newer perp quote when an older refresh quote lands after it, and sends no refresh quote while a typed one is pending (spec/markets/spotPerp.md, "Story: Open and close perpetuals up to 20x leverage")', async () => {
    const fx = installPerpTerminal();
    await loadMarkets();
    await showQuote(fx, 20);
    await loadMarkets();
    await vi.waitFor(() => expect(fx.previews).toHaveLength(2));
    await showQuote(fx, 30);
    await answerPreview(fx, 1);
    await loadMarkets();
    expect(getStoreSnapshot().perpPreview?.collateralCents).toBe(3000);
    void previewPerpOrder("AI16Z", "short", 40, 3);
    await loadMarkets();
    expect(fx.previews).toHaveLength(5);
  });

  it('keeps the shown perp quote when a refresh quote fails, and clears it when a typed quote fails (spec/markets/spotPerp.md, "Story: Open and close perpetuals up to 20x leverage")', async () => {
    const fx = installPerpTerminal();
    await loadMarkets();
    await showQuote(fx, 20);
    await loadMarkets();
    await answerPreview(fx, 1, 500);
    await loadMarkets();
    expect(getStoreSnapshot().perpPreview?.entryPriceCents).toBe(5775);
    await showQuote(fx, 30, 500);
    expect(getStoreSnapshot().perpPreview).toBeNull();
  });
});
