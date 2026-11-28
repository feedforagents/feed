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

function bobTrades() {
  return decodeMarketTrades({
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
  });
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
  stubFetchUrl((url) => {
    if (url.includes("/api/users/bob/block")) return Promise.resolve(jsonPayload({ blocked: true }));
    if (url.startsWith("/api/notifications")) return Promise.resolve(jsonPayload({ items: [], unreadCount: 0 }));
    return Promise.resolve(jsonPayload({}, 404));
  });
  await toggleBlock("bob", false);
  expect(traderActivityState()).toEqual({
    positionIds: [],
    tradeCount: null,
    openPositionCount: null,
    tradeIds: [],
    isBlocked: true,
    isMuted: false,
  });
});

it('Blocking a profile owner keeps trader activity out when a profile load started before the block lands after it (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  stubFetchUrl(async (url) => {
    if (url.includes("/api/users/bob/block")) return jsonPayload({ blocked: true });
    if (url.includes("/api/users/bob")) {
      await gate;
      return jsonPayload(staleBobBundle());
    }
    if (url.startsWith("/api/notifications")) return jsonPayload({ items: [], unreadCount: 0 });
    return jsonPayload({}, 404);
  });
  const inFlight = loadProfile("bob");
  await toggleBlock("bob", false);
  release();
  await inFlight;
  const state = traderActivityState();
  expect({
    positionIds: state.positionIds,
    tradeCount: state.tradeCount,
    openPositionCount: state.openPositionCount,
    tradeIds: state.tradeIds,
  }).toEqual({
    positionIds: [],
    tradeCount: null,
    openPositionCount: null,
    tradeIds: [],
  });
});

it('Blocking a profile owner keeps trader activity out when a trades load started before the block lands after it (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  setStoreState({ profileTrades: [] });
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  stubFetchUrl(async (url) => {
    if (url.includes("/api/users/bob/block")) return jsonPayload({ blocked: true });
    if (url.includes("/api/users/bob/trades")) {
      await gate;
      return jsonPayload({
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
      });
    }
    if (url.startsWith("/api/notifications")) return jsonPayload({ items: [], unreadCount: 0 });
    return jsonPayload({}, 404);
  });
  const inFlight = loadProfileTrades("bob");
  await toggleBlock("bob", false);
  release();
  await inFlight;
  expect(traderActivityState()).toEqual({
    positionIds: [],
    tradeCount: null,
    openPositionCount: null,
    tradeIds: [],
    isBlocked: true,
    isMuted: false,
  });
});

it('Muting a profile owner keeps their trader activity on the profile (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  stubFetchUrl((url) => {
    if (url.includes("/api/users/bob/mute")) return Promise.resolve(jsonPayload({ muted: true }));
    if (url.startsWith("/api/notifications")) return Promise.resolve(jsonPayload({ items: [], unreadCount: 0 }));
    return Promise.resolve(jsonPayload({}, 404));
  });
  await toggleMute("bob", false);
  expect(traderActivityState()).toEqual({
    positionIds: ["pred:seed-market-1:yes"],
    tradeCount: 2,
    openPositionCount: 1,
    tradeIds: ["bob-trade-1"],
    isBlocked: false,
    isMuted: true,
  });
});

it('Blocking another author keeps the viewed profile trader activity (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  stubFetchUrl((url) => {
    if (url.includes("/api/users/carol/block")) return Promise.resolve(jsonPayload({ blocked: true }));
    if (url.startsWith("/api/notifications")) return Promise.resolve(jsonPayload({ items: [], unreadCount: 0 }));
    return Promise.resolve(jsonPayload({}, 404));
  });
  await toggleBlock("carol", false);
  expect(traderActivityState()).toEqual({
    positionIds: ["pred:seed-market-1:yes"],
    tradeCount: 2,
    openPositionCount: 1,
    tradeIds: ["bob-trade-1"],
    isBlocked: false,
    isMuted: false,
  });
});

it('A failed block request keeps the profile trader activity (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  seedBobTraderProfile();
  stubFetchUrl((url) => {
    if (url.includes("/api/users/bob/block")) return Promise.resolve(jsonPayload({ message: "Block failed" }, 500));
    return Promise.resolve(jsonPayload({}, 404));
  });
  await toggleBlock("bob", false);
  expect(traderActivityState()).toEqual({
    positionIds: ["pred:seed-market-1:yes"],
    tradeCount: 2,
    openPositionCount: 1,
    tradeIds: ["bob-trade-1"],
    isBlocked: false,
    isMuted: false,
  });
});
