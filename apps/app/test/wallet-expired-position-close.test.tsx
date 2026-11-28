// @vitest-environment happy-dom
// spec/markets/prediction.md, "Story: Close on schedule, review, resolve, or cancel"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import {
  flush,
  installWalletAppTestLifecycle,
  makeRawPredictionPosition,
  mountWalletWithPredictionPositions,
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

it("still offers a sell close for a prediction position whose market is open", async () => {
  const container = await mountWalletWithPredictionPositions(opened, expiredAndOpenPositions);
  const row = positionRow(container, "Will the open market resolve YES?");
  const closeButton = [...row.querySelectorAll("button")].find((b) => b.textContent?.trim() === "Close");
  if (!closeButton) throw new Error("Close button not found for open position");
  act(() => {
    closeButton.click();
  });
  await flush();
  expect(document.body.textContent).toContain("Confirm Sell YES");
});
