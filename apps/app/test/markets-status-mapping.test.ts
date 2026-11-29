// @vitest-environment happy-dom
// spec/markets/prediction.md, "Story: Close on schedule, review, resolve, or cancel"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { setStoreState } from "../src/web/store-core.ts";
import { toPredictionStatus } from "../src/web/screens/markets-status.ts";
import { decodePredictionMarket } from "../src/web/types.ts";
import {
  flush,
  installAppTestLifecycle,
  installMockNetwork,
  makeViewerSession,
  mountApp,
} from "./app-test-helpers.tsx";

const opened: Root[] = [];

installAppTestLifecycle(opened, () => {
  setStoreState({
    viewer: null,
    route: "Home",
    walletView: false,
    marketsViewMode: "dashboard",
    selectedMarketKind: "prediction",
    selectedMarketId: null,
    predictions: [],
    perps: [],
    positions: [],
  });
});

it("server statuses that close a market map out of the active list", () => {
  expect(toPredictionStatus("expired")).toBe("expired");
  expect(toPredictionStatus("awaiting_proof")).toBe("expired");
  expect(toPredictionStatus("manual_hold")).toBe("expired");
  expect(toPredictionStatus("resolved")).toBe("resolved");
  expect(toPredictionStatus("cancelled")).toBe("cancelled");
  expect(toPredictionStatus("open")).toBe("active");
});

it('an open market past its expiry maps out of the active list (spec/markets/prediction.md, "Resolved, cancelled, held, and expired markets allow no trades, and duplicate resolution pays nothing extra")', () => {
  const now = 1_700_000_000_000;
  expect(toPredictionStatus("open", now - 60_000, now)).toBe("expired");
  expect(toPredictionStatus("open", now, now)).toBe("expired");
  expect(toPredictionStatus("open", now + 60_000, now)).toBe("active");
  expect(toPredictionStatus("open", 0, now)).toBe("active");
  expect(toPredictionStatus("resolved", now - 60_000, now)).toBe("resolved");
});

function decodedMarket(expiresAt: number) {
  const market = decodePredictionMarket({
    id: "mkt-1",
    question: "Will it rain tomorrow?",
    status: "open",
    yesPriceBps: 5700,
    noPriceBps: 4300,
    yesShares: 43000,
    noShares: 57000,
    liquidityCents: 100000,
    expiresAt,
  });
  if (!market) throw new Error("market fixture did not decode");
  return market;
}

async function mountTerminal(expiresAt: number): Promise<HTMLElement> {
  installMockNetwork((path) =>
    path === "/api/auth/me"
      ? {
          authenticated: true,
          viewer: makeViewerSession({ balanceCents: 10500, startingGrantCents: 10000 }),
          acceptedCountries: ["+1"],
          publicAppUrl: window.location.origin,
          devSmsCodeEnabled: true,
        }
      : undefined,
  );
  const { container } = await mountApp(opened);
  await flush();
  act(() => {
    setStoreState({
      route: "Markets",
      walletView: false,
      marketsViewMode: "terminal",
      selectedMarketKind: "prediction",
      selectedMarketId: "mkt-1",
      predictions: [decodedMarket(expiresAt)],
      perps: [],
      positions: [],
      marketsLoading: false,
      marketHistory: [],
      marketTrades: [],
      marketSocialPosts: [],
    });
  });
  await flush();
  return container;
}

function buttonByText(container: HTMLElement, text: string): HTMLButtonElement | undefined {
  return [...container.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent?.trim() === text);
}

it('the terminal offers no trade for an open market past its expiry (spec/markets/prediction.md, "Story: Close on schedule, review, resolve, or cancel")', async () => {
  const container = await mountTerminal(Date.now() - 60_000);
  expect(container.textContent).toContain("Trading Closed");
  expect(buttonByText(container, "Buy YES")).toBeUndefined();
});

it('the terminal still offers a trade for an open market before its expiry (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
  const container = await mountTerminal(Date.now() + 3_600_000);
  expect(buttonByText(container, "Buy YES")).toBeDefined();
  expect(container.textContent).not.toContain("Trading Closed");
});
