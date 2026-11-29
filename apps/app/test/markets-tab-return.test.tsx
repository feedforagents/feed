// @vitest-environment happy-dom
// spec/markets/prediction.md, "Story: Open and trade a prediction market"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { setStoreState } from "../src/web/store-core.ts";
import { storeActions } from "../src/web/store.ts";
import {
  flush,
  installAppTestLifecycle,
  installMockNetwork,
  makeAuthMeResponse,
  mountApp,
} from "./app-test-helpers.tsx";

const opened: Root[] = [];

installAppTestLifecycle(opened, () => {
  setStoreState({ viewer: null, positions: [], predictions: [], perps: [], route: "Home", marketsViewMode: "dashboard", toasts: [] });
});

const QUESTION = "Will the city marathon break its course record this year?";

function installNetwork(): void {
  installMockNetwork((path) => {
    if (path === "/api/auth/me") return makeAuthMeResponse();
    if (path === "/api/markets") {
      return {
        predictions: [
          {
            id: "seed-market-2",
            question: QUESTION,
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
          },
        ],
        perps: [
          {
            ticker: "ACME",
            name: "Acme Corp",
            indexPriceCents: 10000,
            markPriceCents: 10100,
            change24hPct: 1.5,
            volume24hCents: 500_000,
            fundingRateBps: 10,
            longOiCents: 200_000,
            shortOiCents: 100_000,
            maxLeverage: 20,
          },
        ],
        positions: { predictionPositions: [], perpPositions: [] },
      };
    }
    if (path.endsWith("/history")) return [];
    if (path.endsWith("/trades")) return [];
    return undefined;
  });
}

function tabByLabel(label: string): HTMLButtonElement {
  const tab = [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')].find((el) =>
    el.textContent?.trim().startsWith(label),
  );
  if (!tab) throw new Error(`tab ${label} not found`);
  return tab;
}

function buttonContaining(text: string): HTMLButtonElement {
  const button = [...document.querySelectorAll<HTMLButtonElement>("button")].find((el) =>
    el.textContent?.includes(text),
  );
  if (!button) throw new Error(`button containing ${text} not found`);
  return button;
}

async function click(el: HTMLElement): Promise<void> {
  act(() => {
    el.dispatchEvent(new window.MouseEvent("mousedown", { bubbles: true }));
    el.dispatchEvent(new window.MouseEvent("mouseup", { bubbles: true }));
    el.click();
  });
  await flush();
}

it('keeps the Predictions tab when returning from a prediction terminal (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
  installNetwork();
  await mountApp(opened);
  await flush();
  await act(async () => {
    await storeActions.navigate("/markets");
  });
  await flush();

  await click(tabByLabel("Predictions"));
  expect(document.body.textContent).toContain(QUESTION);

  await click(buttonContaining(QUESTION));
  expect(document.body.textContent).toContain("Trade Prediction");

  await click(buttonContaining("Markets"));
  expect(tabByLabel("Predictions").getAttribute("data-state")).toBe("active");
  expect(document.body.textContent).toContain(QUESTION);
});
