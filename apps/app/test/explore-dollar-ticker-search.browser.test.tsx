// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { setStoreState } from "../src/web/store-core.ts";
import {
  installAppTestLifecycle,
  installMockNetwork,
  mountApp,
} from "./app-test-helpers.tsx";
import { storeActions } from "../src/web/store.ts";

const opened: Root[] = [];
installAppTestLifecycle(opened);

it('A $ticker search shows the matching market in the Top tab (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  installMockNetwork((path) => {
    if (path === "/api/auth/me") return { authenticated: false, viewer: null };
    if (path === "/api/explore") {
      return {
        trending: [],
        articles: [],
        search: { posts: [], accounts: [], actors: [], organizations: [], tags: [] },
      };
    }
    if (path === "/api/markets") {
      return {
        predictions: [
          {
            id: "btc-100k",
            question: "Will BTC hit 100k?",
            category: "crypto",
            status: "open",
            yesPriceBps: 6000,
            yesShares: 100,
            noShares: 100,
            liquidityCents: 10000,
          },
        ],
        perps: [],
        positions: { predictionPositions: [], perpPositions: [] },
      };
    }
    return undefined;
  });

  await mountApp(opened);
  await act(async () => {
    window.localStorage.removeItem("feed:ui-mode");
    setStoreState({ localUiMode: "game" });
    await Promise.resolve();
  });
  const main = page.getByRole("main");
  await act(() => storeActions.navigate("/explore"));

  await act(() => userEvent.fill(main.getByLabelText("Search Feed"), "$BTC"));
  await act(() => userEvent.click(main.getByRole("button", { name: "Search", exact: true })));

  await expect.element(main.getByRole("heading", { name: "Markets", exact: true })).toBeInTheDocument();
  await expect.element(main.getByText("Will BTC hit 100k?")).toBeInTheDocument();
  await expect.element(main.getByText('No results for "$BTC"')).not.toBeInTheDocument();
});
