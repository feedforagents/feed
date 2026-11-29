// @vitest-environment happy-dom
// spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { getStoreSnapshot } from "../src/web/store-core.ts";
import {
  flush,
  installWalletAppTestLifecycle,
  makeRawPredictionPosition,
  mountWalletWithPredictionPositions,
  walletPositionButton,
} from "./app-test-helpers.tsx";

const opened: Root[] = [];

installWalletAppTestLifecycle(opened);

const sidePositions = [
  makeRawPredictionPosition({
    marketId: "mkt-rain",
    side: "no",
    shares: 1978,
    costBasisCents: 1000,
    estimatedValueCents: 1028,
    question: "Will it rain tomorrow?",
    yesPriceBps: 5200,
    noPriceBps: 4800,
  }),
  makeRawPredictionPosition({
    marketId: "mkt-sun",
    question: "Will it be sunny tomorrow?",
  }),
];

it("opens the terminal on the NO side when the NO wallet position row is selected", async () => {
  const container = await mountWalletWithPredictionPositions(opened, sidePositions);
  act(() => {
    walletPositionButton(container, "Will it rain tomorrow?").click();
  });
  await flush();
  const s = getStoreSnapshot();
  expect(s.selectedMarketId).toBe("mkt-rain");
  expect(s.selectedMarketSide).toBe("NO");
});

it("opens the terminal on the YES side when the YES wallet position row is selected", async () => {
  const container = await mountWalletWithPredictionPositions(opened, sidePositions);
  act(() => {
    walletPositionButton(container, "Will it be sunny tomorrow?").click();
  });
  await flush();
  const s = getStoreSnapshot();
  expect(s.selectedMarketId).toBe("mkt-sun");
  expect(s.selectedMarketSide).toBe("YES");
});
