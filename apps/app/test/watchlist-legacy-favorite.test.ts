// spec/app/index.md, "Story: Browse, switch modes, and sign in through the JoinSheet"
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

it('legacy raw-case perp favorite can be toggled off (spec/app/index.md, "Story: Browse, switch modes, and sign in through the JoinSheet")', async () => {
  const store = new Map<string, string>([
    ["feed:market-favorites", JSON.stringify(["perp:btc", "perp:BTC", "prediction:m1"])],
  ]);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  });

  const { getStoreSnapshot, toggleWatchlistItem } = await import("../src/web/store-core.ts");
  expect(getStoreSnapshot().watchlist).toEqual(["perp:BTC", "prediction:m1"]);

  toggleWatchlistItem("perp", "btc");
  expect(getStoreSnapshot().watchlist).toEqual(["prediction:m1"]);
  expect(JSON.parse(store.get("feed-watchlist") ?? "null")).toEqual(["prediction:m1"]);

  toggleWatchlistItem("perp", "btc");
  expect(getStoreSnapshot().watchlist).toEqual(["prediction:m1", "perp:BTC"]);
});
