// spec/engine/worldClock.md, "Story: Advance the world clock without blocking on inference"
import { afterEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadWorldStatus } from "../src/web/store-world.ts";
import { installDeferredFetchQueue, jsonResponse } from "./deferred-fetch.ts";

afterEach(() => {
  vi.unstubAllGlobals();
  setStoreState({ worldStatus: null });
});

function status(day: number, hour: number, lastTickAt: number) {
  return {
    currentDay: day,
    currentHour: hour,
    phase: "active",
    gameRunning: true,
    lastTickAt,
    activeMarketsCount: day,
    totalPostsCount: day * 10,
    activeActorsCount: day,
  };
}

it("a stale world-status reply does not move the world clock back", async () => {
  setStoreState({ worldStatus: null });
  const queue = installDeferredFetchQueue();
  const first = loadWorldStatus();
  const second = loadWorldStatus();

  queue.resolveNewest("GET /api/world/status", jsonResponse(status(3, 5, 3000)));
  await second;
  expect(getStoreSnapshot().worldStatus?.currentDay).toBe(3);
  expect(getStoreSnapshot().worldStatus?.currentHour).toBe(5);

  queue.resolveOldest("GET /api/world/status", jsonResponse(status(2, 23, 2000)));
  await first;

  const s = getStoreSnapshot();
  expect(s.worldStatus?.currentDay).toBe(3);
  expect(s.worldStatus?.currentHour).toBe(5);
  expect(s.worldStatus?.lastTickAt).toBe(3000);
});
