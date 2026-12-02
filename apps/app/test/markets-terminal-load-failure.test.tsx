// @vitest-environment happy-dom
// spec/markets/prediction.md, "Story: Open and trade a prediction market"
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { expect, it } from "vitest";
import { setStoreState } from "../src/web/store-core.ts";
import { MarketsScreen } from "../src/web/screens/MarketsScreen.tsx";
import { flush, installAppTestLifecycle, installMockNetwork, makeViewerSession } from "./app-test-helpers.tsx";
import { decodePredictionMarket } from "../src/web/types.ts";

const opened: Root[] = [];

installAppTestLifecycle(opened, () => {
  setStoreState({
    route: "Home",
    marketsViewMode: "dashboard",
    marketsLoading: false,
    marketsLoadFailed: false,
    perps: [],
    predictions: [],
    positions: [],
  });
});

async function mountMarketsScreen(): Promise<HTMLElement> {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  opened.push(root);
  await act(() => Promise.resolve(root.render(<MarketsScreen />)));
  await flush();
  return container;
}

function seedTerminalArrival(marketsLoadFailed: boolean): void {
  setStoreState({
    route: "Markets",
    marketsViewMode: "terminal",
    selectedMarketKind: "prediction",
    selectedMarketId: "mkt-1",
    marketsLoading: false,
    marketsLoadFailed,
    perps: [],
    predictions: [],
    positions: [],
    viewer: null,
    worldStatus: null,
    watchlist: [],
    marketTrades: [],
    marketHistory: [],
    marketSocialPosts: [],
    tradeError: null,
  });
}

it('shows the load-failure retry state when a market link arrival cannot load markets (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
  installMockNetwork((path) => (path === "/api/markets" ? new Response("error", { status: 500 }) : undefined));
  const container = await mountMarketsScreen();
  seedTerminalArrival(true);
  await flush();
  const text = container.textContent ?? "";
  expect(text).toContain("Couldn't load markets");
  expect(text).not.toContain("Market not found");
  const retry = [...container.querySelectorAll("button")].find((b) => b.textContent?.trim() === "Retry");
  expect(retry).toBeDefined();
});

it('still reports a missing market when markets loaded without the linked market (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
  installMockNetwork(() => undefined);
  const container = await mountMarketsScreen();
  seedTerminalArrival(false);
  await flush();
  const text = container.textContent ?? "";
  expect(text).toContain("Market not found");
  expect(text).not.toContain("Couldn't load markets");
});

it('passes a null balance to the terminal while the viewer balance is unknown (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
  installMockNetwork(() => undefined);
  const container = await mountMarketsScreen();
  const decoded = decodePredictionMarket({
    id: "seed-market-1",
    question: "Will the city marathon break its course record this year?",
    description: "Virtual prediction market",
    category: "sports",
    timeframe: "1d",
    yesShares: 5000,
    noShares: 5000,
    liquidityCents: 100_000,
    yesPriceBps: 5000,
    noPriceBps: 5000,
    status: "open",
    expiresAt: Date.now() + 3_600_000,
  });
  if (!decoded) throw new Error("seed market did not decode");
  setStoreState({
    route: "Markets",
    marketsViewMode: "terminal",
    selectedMarketKind: "prediction",
    selectedMarketId: "seed-market-1",
    marketsLoading: false,
    marketsLoadFailed: false,
    perps: [],
    predictions: [decoded],
    positions: [],
    viewer: makeViewerSession({ balanceCents: 10500, startingGrantCents: 10000, uiMode: "game" }),
    viewerBalanceKnown: false,
    worldStatus: null,
    watchlist: [],
    marketTrades: [],
    marketHistory: [],
    marketSocialPosts: [],
    tradeError: null,
  });
  await flush();
  const text = container.textContent ?? "";
  expect(text).toContain("Avail —");
  expect(text).not.toContain("Avail 105 pts");
});