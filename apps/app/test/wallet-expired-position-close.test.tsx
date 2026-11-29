// @vitest-environment happy-dom
// spec/markets/prediction.md, "Story: Close on schedule, review, resolve, or cancel"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { setStoreState } from "../src/web/store-core.ts";
import { decodePositions } from "../src/web/types.ts";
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
  while (row && ![...row.querySelectorAll("button")].some((b) => b.textContent?.trim() === "Close") && !row.textContent?.includes("Awaiting resolution") && !row.textContent?.includes("Below minimum sell size")) {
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

it('does not offer a sell close for an open prediction position below the minimum sell size (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
  const container = await mountWalletWithPredictionPositions(opened, [
    makeRawPredictionPosition({
      marketId: "mkt-dust",
      marketStatus: "open",
      shares: 50,
      costBasisCents: 28,
      estimatedValueCents: 28,
      grossEstimatedValueCents: 29,
      question: "Will the dust market resolve YES?",
    }),
  ]);
  const row = positionRow(container, "Will the dust market resolve YES?");
  const closeButtons = [...row.querySelectorAll("button")].filter((b) => b.textContent?.trim() === "Close");
  expect(closeButtons).toHaveLength(0);
});

it('still offers a sell close for an open prediction position at the minimum sell size (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
  const container = await mountWalletWithPredictionPositions(opened, [
    makeRawPredictionPosition({
      marketId: "mkt-minimum",
      marketStatus: "open",
      shares: 100,
      costBasisCents: 57,
      estimatedValueCents: 57,
      grossEstimatedValueCents: 58,
      question: "Will the open market resolve YES?",
    }),
  ]);
  await openCloseDialog(container);
});
