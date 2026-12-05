// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { setStoreState } from "../src/web/store-core.ts";
import { setExploreUrlQuery } from "../src/web/store.ts";
import {
  installAppTestLifecycle,
  installMockNetwork,
  mountApp,
} from "./app-test-helpers.tsx";

const opened: Root[] = [];
installAppTestLifecycle(opened);

it('shows the Markets section on the Top tab for a "$BTC" search (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  installMockNetwork((path) => {
    if (path === "/api/auth/me") return { authenticated: false, viewer: null };
    if (path === "/api/explore") {
      return { trending: [], articles: [], search: { posts: [], accounts: [], actors: [], organizations: [], tags: [] } };
    }
    if (path === "/api/markets") {
      return {
        predictions: [
          {
            id: "pred-btc",
            question: "Will BTC close above $100k?",
            status: "open",
            yesPriceBps: 6200,
            category: "Crypto",
            expiresAt: Date.now() + 86_400_000,
          },
        ],
        perps: [
          { ticker: "BTC", name: "Bitcoin", indexPriceCents: 10_000_000, markPriceCents: 10_000_000 },
        ],
        positions: { predictionPositions: [], perpPositions: [] },
      };
    }
    return undefined;
  });

  // The Markets section only renders in Game mode, and the mode is read
  // from persisted local storage at boot — a test in the same browser
  // worker can leave it on Social. Pin Game mode so this test is stable.
  act(() => {
    setStoreState({ localUiMode: "game" });
  });

  await mountApp(opened);
  await act(() => userEvent.click(page.getByRole("button", { name: "Explore", exact: true }).first()));
  act(() => {
    setExploreUrlQuery("$BTC");
  });

  await expect.element(page.getByRole("heading", { name: "Markets", exact: true })).toBeInTheDocument();
});
