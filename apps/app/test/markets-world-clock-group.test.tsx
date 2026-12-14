// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { expect, it } from "vitest";
import { setStoreState } from "../src/web/store-core.ts";
import { MarketsScreen } from "../src/web/screens/MarketsScreen.tsx";
import { flush, installAppTestLifecycle, installMockNetwork } from "./app-test-helpers.tsx";

const opened: Root[] = [];

installAppTestLifecycle(opened, () => {
  setStoreState({ route: "Home", worldStatus: null });
});

it('the markets world clock is the named group its label claims (spec/app/gameplayJourney.md, "Story: Walk the full Feed gameplay loop from visitor to settlement")', async () => {
  installMockNetwork(() => undefined);
  setStoreState({
    route: "Markets",
    marketsViewMode: "dashboard",
    marketsLoading: false,
    marketsLoadFailed: false,
    perps: [],
    predictions: [],
    positions: [],
    viewer: null,
    watchlist: [],
    worldStatus: {
      currentDay: 3,
      currentHour: 7,
      phase: "active",
      gameRunning: true,
      lastTickAt: 0,
      activeMarketsCount: 2,
      totalPostsCount: 0,
      activeActorsCount: 0,
    },
  });

  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  opened.push(root);
  await act(() => Promise.resolve(root.render(<MarketsScreen />)));
  await flush();

  const hud = container.querySelector('[aria-label="World clock: Day 3, Hour 7, active"]');
  expect(hud).not.toBeNull();
  expect(hud?.getAttribute("role")).toBe("group");
  expect(hud?.textContent).toContain("Day 3");
  expect(hud?.textContent).toContain("Hour 7");
});
