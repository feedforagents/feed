// @vitest-environment happy-dom
// spec/markets/prediction.md, "Story: Close on schedule, review, resolve, or cancel"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { setStoreState } from "../src/web/store-core.ts";
import { decodePositions } from "../src/web/types.ts";
import { flush, installAppTestLifecycle, installMockNetwork, makeViewerSession, mountApp } from "./app-test-helpers.tsx";

const opened: Root[] = [];

installAppTestLifecycle(opened, () => {
  setStoreState({ viewer: null, positions: [], route: "Home", walletView: false, selectedMarketSide: "YES" });
});

function respond(path: string): unknown {
  if (path === "/api/auth/me") {
    return {
      authenticated: true,
      viewer: makeViewerSession({ balanceCents: 10500, startingGrantCents: 10000 }),
      acceptedCountries: ["+1"],
      publicAppUrl: window.location.origin,
      devSmsCodeEnabled: true,
    };
  }
  return undefined;
}

async function mountWalletWithPositions(): Promise<HTMLElement> {
  installMockNetwork(respond);
  const { container } = await mountApp(opened);
  await flush();
  const positions = decodePositions({
    predictionPositions: [
      {
        marketId: "mkt-expired",
        marketStatus: "expired",
        side: "yes",
        shares: 1500,
        costBasisCents: 800,
        estimatedValueCents: 0,
        grossEstimatedValueCents: 0,
        question: "Will the expired market resolve YES?",
        yesPriceBps: 5700,
        noPriceBps: 4300,
        settledAt: null,
      },
      {
        marketId: "mkt-open",
        marketStatus: "open",
        side: "yes",
        shares: 1500,
        costBasisCents: 800,
        estimatedValueCents: 850,
        grossEstimatedValueCents: 851,
        question: "Will the open market resolve YES?",
        yesPriceBps: 5700,
        noPriceBps: 4300,
        settledAt: null,
      },
    ],
  });
  act(() => {
    setStoreState({
      route: "Markets",
      walletView: true,
      viewer: makeViewerSession({ balanceCents: 10500, startingGrantCents: 10000 }),
      positions,
    });
  });
  await flush();
  return container;
}

function positionRow(container: HTMLElement, question: string): HTMLElement {
  const button = [...container.querySelectorAll("button")].find((b) => b.textContent?.includes(question));
  if (!button) throw new Error(`position row not found: ${question}; text=${(container.textContent ?? "").slice(0, 400)}`);
  let row: HTMLElement | null = button;
  while (row && ![...row.querySelectorAll("button")].some((b) => b.textContent?.trim() === "Close") && !row.textContent?.includes("Awaiting resolution")) {
    row = row.parentElement;
  }
  if (!row) throw new Error(`position row container not found: ${question}`);
  return row;
}

it("does not offer a sell close for a prediction position whose market has expired", async () => {
  const container = await mountWalletWithPositions();
  const row = positionRow(container, "Will the expired market resolve YES?");
  const closeButtons = [...row.querySelectorAll("button")].filter((b) => b.textContent?.trim() === "Close");
  expect(closeButtons).toHaveLength(0);
  expect(row.textContent).toContain("Awaiting resolution");
});

it("still offers a sell close for a prediction position whose market is open", async () => {
  const container = await mountWalletWithPositions();
  const row = positionRow(container, "Will the open market resolve YES?");
  const closeButton = [...row.querySelectorAll("button")].find((b) => b.textContent?.trim() === "Close");
  if (!closeButton) throw new Error("Close button not found for open position");
  act(() => {
    closeButton.click();
  });
  await flush();
  expect(document.body.textContent).toContain("Confirm Sell YES");
});
