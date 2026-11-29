// @vitest-environment happy-dom
// spec/markets/prediction.md, "Story: Close on schedule, review, resolve, or cancel"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { setStoreState } from "../src/web/store-core.ts";
import { decodePositions, decodePredictionMarket } from "../src/web/types.ts";
import {
  findButtonByText,
  flush,
  installWalletAppTestLifecycle,
  makeRawPredictionPosition,
  mountWalletWithPredictionPositions,
  requestUrl,
  walletPositionButton,
} from "./app-test-helpers.tsx";

const opened: Root[] = [];

installWalletAppTestLifecycle(opened);

const expiredAndOpenPositions = [
  makeRawPredictionPosition({
    marketId: "mkt-expired",
    marketStatus: "expired",
    estimatedValueCents: 0,
    grossEstimatedValueCents: 0,
    question: "Will the expired market resolve YES?",
  }),
  makeRawPredictionPosition({
    marketId: "mkt-open",
    marketStatus: "open",
    grossEstimatedValueCents: 851,
    question: "Will the open market resolve YES?",
  }),
];

function positionRow(container: HTMLElement, question: string): HTMLElement {
  let row: HTMLElement | null = walletPositionButton(container, question);
  while (row && ![...row.querySelectorAll("button")].some((b) => b.textContent?.trim() === "Close") && !row.textContent?.includes("Awaiting resolution")) {
    row = row.parentElement;
  }
  if (!row) throw new Error(`position row container not found: ${question}`);
  return row;
}

it("does not offer a sell close for a prediction position whose market has expired", async () => {
  const container = await mountWalletWithPredictionPositions(opened, expiredAndOpenPositions);
  const row = positionRow(container, "Will the expired market resolve YES?");
  const closeButtons = [...row.querySelectorAll("button")].filter((b) => b.textContent?.trim() === "Close");
  expect(closeButtons).toHaveLength(0);
  expect(row.textContent).toContain("Awaiting resolution");
});

async function openCloseDialog(container: HTMLElement): Promise<void> {
  const row = positionRow(container, "Will the open market resolve YES?");
  const closeButton = [...row.querySelectorAll("button")].find((b) => b.textContent?.trim() === "Close");
  if (!closeButton) throw new Error("Close button not found for open position");
  act(() => {
    closeButton.click();
  });
  await flush();
  expect(document.body.textContent).toContain("Confirm Sell YES");
}

it("still offers a sell close for a prediction position whose market is open", async () => {
  const container = await mountWalletWithPredictionPositions(opened, expiredAndOpenPositions);
  await openCloseDialog(container);
});

function recordSellRequests(): Array<Record<string, unknown>> {
  const sells: Array<Record<string, unknown>> = [];
  const inner = globalThis.fetch;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
    if (requestUrl(input).pathname.endsWith("/sell")) {
      sells.push(JSON.parse(typeof init?.body === "string" ? init.body : "{}") as Record<string, unknown>);
    }
    return inner(input, init);
  });
  return sells;
}

async function confirmCloseAfterLivePositionChange(
  changed: Record<string, unknown> | null,
): Promise<Array<Record<string, unknown>>> {
  const container = await mountWalletWithPredictionPositions(opened, [
    makeRawPredictionPosition({ marketStatus: "open" }),
  ]);
  const sells = recordSellRequests();
  await openCloseDialog(container);
  if (changed) {
    act(() => {
      setStoreState({ positions: decodePositions({ predictionPositions: [makeRawPredictionPosition(changed)] }) });
    });
    await flush();
  }
  const confirmButton = findButtonByText("Confirm Trade");
  if (!confirmButton) throw new Error("Confirm Trade button not found");
  act(() => {
    confirmButton.click();
  });
  await flush();
  return sells;
}

it("submits nothing when the position grows while the close dialog is open", async () => {
  const sells = await confirmCloseAfterLivePositionChange({
    marketStatus: "open",
    shares: 2000,
    estimatedValueCents: 1134,
    grossEstimatedValueCents: 1135,
  });
  expect(sells).toEqual([]);
  expect(document.body.textContent).not.toContain("Confirm Sell YES");
});

it("submits nothing when the position shrinks while the close dialog is open", async () => {
  const sells = await confirmCloseAfterLivePositionChange({
    marketStatus: "open",
    shares: 1000,
    estimatedValueCents: 567,
    grossEstimatedValueCents: 568,
  });
  expect(sells).toEqual([]);
  expect(document.body.textContent).not.toContain("Confirm Sell YES");
});

it("submits nothing when the market stops being open while the close dialog is open", async () => {
  const sells = await confirmCloseAfterLivePositionChange({ marketStatus: "expired" });
  expect(sells).toEqual([]);
  expect(document.body.textContent).not.toContain("Confirm Sell YES");
});

it("submits the confirmed share count when the position is unchanged", async () => {
  const sells = await confirmCloseAfterLivePositionChange(null);
  expect(sells).toEqual([{ side: "yes", shareUnits: 1500, shares: 1500 }]);
});

function seedOpenPredictionMarket(expiresAt: number): void {
  const market = decodePredictionMarket({
    id: "mkt-open",
    question: "Will the open market resolve YES?",
    status: "open",
    yesPriceBps: 5700,
    noPriceBps: 4300,
    yesShares: 43000,
    noShares: 57000,
    liquidityCents: 100000,
    expiresAt,
  });
  if (!market) throw new Error("market fixture did not decode");
  act(() => {
    setStoreState({ predictions: [market] });
  });
}

it("does not offer a sell close for an open-status position whose market is past its expiry", async () => {
  const container = await mountWalletWithPredictionPositions(opened, [
    makeRawPredictionPosition({ marketStatus: "open" }),
  ]);
  seedOpenPredictionMarket(Date.now() - 60_000);
  await flush();
  const row = positionRow(container, "Will the open market resolve YES?");
  const closeButtons = [...row.querySelectorAll("button")].filter((b) => b.textContent?.trim() === "Close");
  expect(closeButtons).toHaveLength(0);
  expect(row.textContent).toContain("Awaiting resolution");
});

it("submits nothing when the market passes its expiry while the close dialog is open", async () => {
  const container = await mountWalletWithPredictionPositions(opened, [
    makeRawPredictionPosition({ marketStatus: "open" }),
  ]);
  seedOpenPredictionMarket(Date.now() + 3_600_000);
  await flush();
  const sells = recordSellRequests();
  await openCloseDialog(container);
  seedOpenPredictionMarket(Date.now() - 60_000);
  await flush();
  const confirmButton = findButtonByText("Confirm Trade");
  if (!confirmButton) throw new Error("Confirm Trade button not found");
  act(() => {
    confirmButton.click();
  });
  await flush();
  expect(sells).toEqual([]);
  expect(document.body.textContent).not.toContain("Confirm Sell YES");
});
