// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, expect, it, vi } from "vitest";

function stubStorage(entries: Record<string, string>) {
  const store = new Map(Object.entries(entries));
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  });
  return store;
}

afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

it('a legacy lowercase perp favorite can be unstarred (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  const store = stubStorage({
    "feed:market-favorites": JSON.stringify(["perp:btc", " perp:eth ", "perp:BTC", "prediction:m1", "prediction:m1"]),
  });
  const { getStoreSnapshot, toggleWatchlistItem } = await import("../src/web/store-core.ts");
  expect(getStoreSnapshot().watchlist).toEqual(["perp:BTC", "perp:ETH", "prediction:m1"]);
  toggleWatchlistItem("perp", "BTC");
  expect(getStoreSnapshot().watchlist).toEqual(["perp:ETH", "prediction:m1"]);
  toggleWatchlistItem("perp", "eth");
  expect(getStoreSnapshot().watchlist).toEqual(["prediction:m1"]);
  expect(store.get("feed-watchlist")).toBe(JSON.stringify(["prediction:m1"]));
});

it('a stored watchlist in current form loads unchanged (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  stubStorage({ "feed-watchlist": JSON.stringify(["perp:BTC", "prediction:m1"]) });
  const { getStoreSnapshot } = await import("../src/web/store-core.ts");
  expect(getStoreSnapshot().watchlist).toEqual(["perp:BTC", "prediction:m1"]);
});
