// spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts"
import { afterEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadProfile, loadProfileTrades, toggleBlock, toggleMute } from "../src/web/store-world.ts";
import { decodeMarketTrades, decodePositions } from "../src/web/types.ts";
import { makeRawProfileBundle } from "./app-test-helpers.tsx";
import {
  aliceViewer,
  bobPostRaw,
  jsonPayload,
  makeProfileBundle,
  resetModerationStore,
  stubFailedBlock,
  stubFetchUrl,
} from "./moderation-fixtures.ts";

const createdAt = Date.now() - 60_000;

function bobPositions() {
  return decodePositions({
    predictionPositions: [
      {
        marketId: "seed-market-1",
        side: "yes",
        shares: 400,
        costBasisCents: 200,
        estimatedValueCents: 240,
        yesPriceBps: 6000,
        question: "Seed market",
      },
    ],
    perpPositions: [],
  });
}

function bobTradesPayload() {
  return {
    trades: [
      {
        id: "bob-trade-1",
        marketKind: "prediction",
        side: "buy_yes",
        traderId: "bob",
        traderHandle: "bob",
        traderDisplayName: "Bob Trader",
        notionalCents: 200,
        priceCents: 50,
        sharesOrSize: 400,
        createdAt,
      },
    ],
  };
}

function bobTrades() {
  return decodeMarketTrades(bobTradesPayload());
}

function carolTradesPayload() {
  return {
    trades: bobTradesPayload().trades.map((trade) => ({
      ...trade,
      id: "carol-trade-1",
      traderId: "carol",
      traderHandle: "carol",
      traderDisplayName: "Carol Trader",
    })),
  };
}

function makeGate() {
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { gate, release: () => release() };
}

function seedBobTraderProfile(): void {
  setStoreState({
    viewer: aliceViewer,
    route: "Profile",
    feedTab: "latest",
    profileHandle: "bob",
    profileBundle: {
      ...makeProfileBundle("bob", "Bob Trader", 0, 0, false),
      tradeCount: 2,
      openPositionCount: 1,
      positions: bobPositions(),
    },
    profileTrades: bobTrades(),
    profileTradesLoading: false,
    blockedAccounts: [],
    mutedAccounts: [],
    errorMessage: null,
  });
}


const clearedActivity = { positionIds: [] as string[], tradeCount: null, openPositionCount: null, tradeIds: [] as string[] };
const keptActivity = {
  positionIds: ["pred:seed-market-1:yes"],
  tradeCount: 2,
  openPositionCount: 1,
  tradeIds: ["bob-trade-1"],
};

function activityOnly(state: ReturnType<typeof traderActivityState>) {
  return {
    positionIds: state.positionIds,
    tradeCount: state.tradeCount,
    openPositionCount: state.openPositionCount,
    tradeIds: state.tradeIds,
  };
}


function bobFetchResponse(url: string) {
  if (url.includes("/api/users/bob/block")) return jsonPayload({ blocked: true });
  if (url.includes("/api/users/bob/trades")) return jsonPayload(bobTradesPayload());
  if (url.includes("/api/users/bob")) return jsonPayload(staleBobBundle());
  if (url.startsWith("/api/notifications")) return jsonPayload({ items: [], unreadCount: 0 });
  return jsonPayload({}, 404);
}

function stubBobProfileFetch() {
  stubFetchUrl((url) => Promise.resolve(bobFetchResponse(url)));
}

function stubGatedBobFetch(gate: Promise<void>, isGated: (url: string) => boolean, gatedPayload: () => ReturnType<typeof jsonPayload>) {
  stubFetchUrl(async (url) => {
    if (isGated(url)) {
      await gate;
      return gatedPayload();
    }
    if (url.includes("/api/users/bob/block")) return jsonPayload({ blocked: true });
    if (url.startsWith("/api/notifications")) return jsonPayload({ items: [], unreadCount: 0 });
    return jsonPayload({}, 404);
  });
}

function traderActivityState() {
  const s = getStoreSnapshot();
  return {
    positionIds: s.profileBundle?.positions.map((p) => p.row.id),
    tradeCount: s.profileBundle?.tradeCount,
    openPositionCount: s.profileBundle?.openPositionCount,
    tradeIds: s.profileTrades.map((t) => t.id),
    isBlocked: s.profileBundle?.summary.isBlocked,
    isMuted: s.profileBundle?.summary.isMuted,
  };
}

function staleBobBundle(): Record<string, unknown> {
  const raw = makeRawProfileBundle({
    handle: "bob",
    displayName: "Bob Trader",
    createdAt,
    postsCount: 1,
    posts: [bobPostRaw],
  });
  const profile = raw.profile as Record<string, unknown>;
  return {
    ...raw,
    profile: { ...profile, tradeCount: 2, openPositionCount: 1 },
    positions: {
      predictionPositions: [
        {
          marketId: "seed-market-1",
          side: "yes",
          shares: 400,
          costBasisCents: 200,
          estimatedValueCents: 240,
          yesPriceBps: 6000,
          question: "Seed market",
        },
      ],
      perpPositions: [],
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetModerationStore();
  setStoreState({
    profileLoading: false,
    profileTrades: [],
    profileTradesLoading: false,
    blockedAccounts: [],
    mutedAccounts: [],
    errorMessage: null,
  });
});

it('Blocking a profile owner clears their trader activity from the arrival profile (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  stubBobProfileFetch();
  await toggleBlock("bob", false);
  expect(traderActivityState()).toEqual({ ...clearedActivity, isBlocked: true, isMuted: false });
});

it('Blocking a profile owner keeps trader activity out when a profile load started before the block lands after it (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  const { gate, release } = makeGate();
  stubGatedBobFetch(gate, (url) => url.includes("/api/users/bob") && !url.includes("/block"), () => jsonPayload(staleBobBundle()));
  const inFlight = loadProfile("bob");
  await toggleBlock("bob", false);
  release();
  await inFlight;
  expect(activityOnly(traderActivityState())).toEqual(clearedActivity);
});

it('Blocking a profile owner keeps trader activity out when a trades load started before the block lands after it (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  setStoreState({ profileTrades: [] });
  const { gate, release } = makeGate();
  stubGatedBobFetch(gate, (url) => url.includes("/api/users/bob/trades"), () => jsonPayload(bobTradesPayload()));
  const inFlight = loadProfileTrades("bob");
  await toggleBlock("bob", false);
  release();
  await inFlight;
  expect(traderActivityState()).toEqual({ ...clearedActivity, isBlocked: true, isMuted: false });
});

it('Muting a profile owner keeps their trader activity on the profile (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  stubFetchUrl((url) => {
    if (url.includes("/api/users/bob/mute")) return Promise.resolve(jsonPayload({ muted: true }));
    if (url.startsWith("/api/notifications")) return Promise.resolve(jsonPayload({ items: [], unreadCount: 0 }));
    return Promise.resolve(jsonPayload({}, 404));
  });
  await toggleMute("bob", false);
  expect(traderActivityState()).toEqual({ ...keptActivity, isBlocked: false, isMuted: true });
});

it('Blocking another author keeps the viewed profile trader activity (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  stubFetchUrl((url) => {
    if (url.includes("/api/users/carol/block")) return Promise.resolve(jsonPayload({ blocked: true }));
    if (url.startsWith("/api/notifications")) return Promise.resolve(jsonPayload({ items: [], unreadCount: 0 }));
    return Promise.resolve(jsonPayload({}, 404));
  });
  await toggleBlock("carol", false);
  expect(traderActivityState()).toEqual({ ...keptActivity, isBlocked: false, isMuted: false });
});

it('A failed block request keeps the profile trader activity (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  stubFailedBlock("bob");
  await toggleBlock("bob", false);
  expect(traderActivityState()).toEqual({ ...keptActivity, isBlocked: false, isMuted: false });
});

it('Unblocking a profile owner restores their trades on the open profile (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  stubBobProfileFetch();
  await toggleBlock("bob", false);
  expect(traderActivityState().tradeIds).toEqual([]);
  await toggleBlock("bob", true);
  expect(traderActivityState()).toEqual({ ...keptActivity, isBlocked: false, isMuted: false });
});

it('A block response landing after a sign-in as another account keeps that account trader activity view (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  const { gate, release } = makeGate();
  stubGatedBobFetch(gate, (url) => url.includes("/api/users/bob/block"), () => jsonPayload({ blocked: true }));
  const inFlight = toggleBlock("bob", false);
  seedBobTraderProfile();
  setStoreState({ viewer: { ...aliceViewer, accountId: "erin", handle: "erin", displayName: "Erin Player" } });
  release();
  await inFlight;
  expect(activityOnly(traderActivityState())).toEqual(keptActivity);
});

it('Unblocking a profile owner keeps another profile trades load that started during the unblock replies reload (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  stubBobProfileFetch();
  await toggleBlock("bob", false);
  expect(traderActivityState().tradeIds).toEqual([]);
  const repliesGate = makeGate();
  const carolGate = makeGate();
  let repliesStarted = false;
  let carolTradesStarted = false;
  stubFetchUrl(async (url) => {
    if (url.includes("authorHandle=bob")) {
      repliesStarted = true;
      await repliesGate.gate;
      return jsonPayload({}, 404);
    }
    if (url.includes("/api/users/carol/trades")) {
      carolTradesStarted = true;
      await carolGate.gate;
      return jsonPayload(carolTradesPayload());
    }
    return bobFetchResponse(url);
  });
  const unblocking = toggleBlock("bob", true);
  await vi.waitFor(() => {
    expect(repliesStarted).toBe(true);
  });
  setStoreState({
    profileHandle: "carol",
    profileBundle: { ...makeProfileBundle("carol", "Carol Trader", 0, 0, false), tradeCount: 1, openPositionCount: 0 },
    profileTrades: [],
    profileTradesLoading: false,
  });
  const carolLoad = loadProfileTrades("carol");
  await vi.waitFor(() => {
    expect(carolTradesStarted).toBe(true);
  });
  repliesGate.release();
  await unblocking;
  carolGate.release();
  await carolLoad;
  expect(getStoreSnapshot().profileHandle).toBe("carol");
  expect(getStoreSnapshot().profileTrades.map((trade) => trade.id)).toEqual(["carol-trade-1"]);
  expect(getStoreSnapshot().profileTradesLoading).toBe(false);
});

it("decodeMarketTrades tones exit trades by their directional flow", () => {
  const toneOf = (side: string) => decodeMarketTrades({ trades: [{ side }] })[0]?.tone;
  expect(toneOf("open_long")).toBe("ok");
  expect(toneOf("close_long")).toBe("destructive");
  expect(toneOf("open_short")).toBe("destructive");
  expect(toneOf("close_short")).toBe("ok");
  expect(toneOf("buy_yes")).toBe("ok");
  expect(toneOf("sell_yes")).toBe("destructive");
  expect(toneOf("buy_no")).toBe("destructive");
  expect(toneOf("sell_no")).toBe("ok");
});
