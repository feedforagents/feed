// @vitest-environment happy-dom
// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { setStoreState } from "../src/web/store-core.ts";
import { flush, installAppTestLifecycle, installMockNetwork, makeViewerSession, mountApp } from "./app-test-helpers.tsx";

const opened: Root[] = [];

installAppTestLifecycle(opened, () => {
  setStoreState({ viewer: null, route: "Home" });
});

const aixPerp = {
  card: {
    kind: "perp",
    id: "perp-aix",
    ticker: "AIX",
    name: "Aixios",
    indexPricePts: "12.00",
    markPricePts: "12.50",
    fundingRatePct: "0.01%",
    openInterestPts: "1,000 pts",
    change24hPct: 2.5,
    maxLeverage: 20,
  },
  ticker: "AIX",
  organizationId: null,
  orgImageUrl: null,
  indexCents: 1200,
  markCents: 1250,
  change24hPct: 2.5,
  volume24hCents: 100000,
  fundingRateBps: 1,
  openInterestCents: 100000,
  longOiCents: 50000,
  shortOiCents: 50000,
  history: [],
} as const;

async function openExploreDollarSearch(container: HTMLElement, query: string) {
  await act(() =>
    Promise.resolve(
      setStoreState({
        viewer: makeViewerSession(),
        route: "Explore",
        exploreQuery: query,
        explore: { trending: [], articles: [], posts: [], accounts: [], actors: [], organizations: [], tags: [] },
        perps: [aixPerp],
        predictions: [],
      }),
    ),
  );
  await flush();
}

it("Explore Top shows the Markets section for a $TICKER search with a matching perp", async () => {
  installMockNetwork(() => undefined);
  const { container } = await mountApp(opened);
  await flush();

  await openExploreDollarSearch(container, "$AIX");
  expect(container.textContent).toContain("Markets");
  expect(container.textContent).toContain("Aixios");
  expect(container.textContent).not.toContain('No results for "$AIX"');
});

it("Explore Top still shows the Markets section for a plain ticker search", async () => {
  installMockNetwork(() => undefined);
  const { container } = await mountApp(opened);
  await flush();

  await openExploreDollarSearch(container, "AIX");
  expect(container.textContent).toContain("Markets");
  expect(container.textContent).toContain("Aixios");
});

it("Explore Top shows no results for a $TICKER search with no matching market", async () => {
  installMockNetwork(() => undefined);
  const { container } = await mountApp(opened);
  await flush();

  await openExploreDollarSearch(container, "$ZZZ");
  expect(container.textContent).toContain('No results for "$ZZZ"');
});
