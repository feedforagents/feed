// @vitest-environment happy-dom
// spec/markets/prediction.md, "Story: Open and trade a prediction market"
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { expect, it } from "vitest";
import { setStoreState } from "../src/web/store-core.ts";
import { MarketsScreen } from "../src/web/screens/MarketsScreen.tsx";
import { flush, installAppTestLifecycle, installMockNetwork } from "./app-test-helpers.tsx";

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
      installMockNetwork((path) =>
      path === "/api/markets"
        ? Response.json(
            {
              predictions: [],
              perps: [],
              positions: { predictionPositions: [], perpPositions: [] },
            },
            { status: 500 },
          )
        : undefined,
    );
    seedTerminalArrival(true);
  const container = await mountMarketsScreen();
  const text = container.textContent ?? "";
  expect(text).toContain("Couldn't load markets");
  expect(text).not.toContain("Market not found");
  const retry = [...container.querySelectorAll("button")].find((b) => b.textContent?.trim() === "Retry");
  expect(retry).toBeDefined();
});

it('still reports a missing market when markets loaded without the linked market (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
  installMockNetwork(() => undefined);
    seedTerminalArrival(false);
  const container = await mountMarketsScreen();
  const text = container.textContent ?? "";
  expect(text).toContain("Market not found");
  expect(text).not.toContain("Couldn't load markets");
});
