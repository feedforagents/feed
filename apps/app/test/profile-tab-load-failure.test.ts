// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadProfileLikes, loadProfileReplies, loadProfileTrades } from "../src/web/store-world.ts";
import { aliceViewer, makeProfileBundle, postRaw, resetModerationStore, stubFetchUrl } from "./moderation-fixtures.ts";

function openBobProfile() {
  setStoreState({
    viewer: aliceViewer,
    profileBundle: makeProfileBundle("bob", "Bob Trader", 6, 4, false),
    profileHandle: "bob",
    route: "Profile",
    errorMessage: null,
    toasts: [],
  });
}

function failedResponse(message: string) {
  return Promise.resolve(Response.json({ message }, { status: 500 }));
}

function expectFailureNotice(message: string): void {
  const current = getStoreSnapshot();
  expect(current.errorMessage).toBe(message);
  expect(current.toasts.some((t) => t.tone === "destructive" && t.message === message)).toBe(true);
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetModerationStore();
  setStoreState({ errorMessage: null, toasts: [], profileReplies: [], profileRepliesLoadFailed: false, profileLikes: [], profileLikesLoadFailed: false, profileTrades: [], profileTradesLoadFailed: false });
});

it('A failed Replies tab load reports the failure instead of presenting an empty list (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  stubFetchUrl(() => failedResponse("Replies unavailable"));

  await loadProfileReplies("bob");

  expect(getStoreSnapshot().profileRepliesLoading).toBe(false);
  expect(getStoreSnapshot().profileReplies).toEqual([]);
  expectFailureNotice("Replies unavailable");
});

it('A failed Likes tab load reports the failure instead of presenting an empty list (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  stubFetchUrl(() => failedResponse("Likes unavailable"));

  await loadProfileLikes("bob");

  expect(getStoreSnapshot().profileLikesLoading).toBe(false);
  expect(getStoreSnapshot().profileLikes).toEqual([]);
  expectFailureNotice("Likes unavailable");
});

it('A failed Trades tab load reports the failure instead of presenting an empty list (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  stubFetchUrl(() => failedResponse("Trades unavailable"));

  await loadProfileTrades("bob");

  expect(getStoreSnapshot().profileTradesLoading).toBe(false);
  expect(getStoreSnapshot().profileTrades).toEqual([]);
  expectFailureNotice("Trades unavailable");
});

it('A failed first Replies tab load is marked as a load failure instead of an empty replies list (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  stubFetchUrl(() => failedResponse("Replies unavailable"));

  await loadProfileReplies("bob");

  const s = getStoreSnapshot();
  expect(s.profileRepliesLoading).toBe(false);
  expect(s.profileReplies).toEqual([]);
  expect(s.profileRepliesLoadFailed).toBe(true);
});

it('Retrying after a failed first Replies tab load clears the failure and shows the replies (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  let calls = 0;
  stubFetchUrl(() => {
    calls += 1;
    return calls === 1
      ? failedResponse("Replies unavailable")
      : Promise.resolve(Response.json({
        items: [postRaw({ id: "bob-reply", authorId: "bob", authorHandle: "bob", authorDisplayName: "Bob Trader", replyToPostId: "post-x" })],
        nextCursor: null,
      }));
  });

  await loadProfileReplies("bob");
  expect(getStoreSnapshot().profileRepliesLoadFailed).toBe(true);

  await loadProfileReplies("bob");

  const s = getStoreSnapshot();
  expect(s.profileRepliesLoadFailed).toBe(false);
  expect(s.profileReplies.map((p) => p.card.id)).toEqual(["bob-reply"]);
});

it('A successful empty Replies tab load stays a genuine empty list, not a load failure (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  stubFetchUrl(() => Promise.resolve(Response.json({ items: [], nextCursor: null })));

  await loadProfileReplies("bob");

  const s = getStoreSnapshot();
  expect(s.profileReplies).toEqual([]);
  expect(s.profileRepliesLoadFailed).toBe(false);
});

it('A failed first Trades tab load is marked as a load failure instead of an empty trades list (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  stubFetchUrl(() => failedResponse("Trades unavailable"));

  await loadProfileTrades("bob");

  const s = getStoreSnapshot();
  expect(s.profileTradesLoading).toBe(false);
  expect(s.profileTrades).toEqual([]);
  expect(s.profileTradesLoadFailed).toBe(true);
});

it('Retrying after a failed first Trades tab load clears the failure and shows the trades (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  let calls = 0;
  stubFetchUrl(() => {
    calls += 1;
    return calls === 1
      ? failedResponse("Trades unavailable")
      : Promise.resolve(Response.json({
        trades: [{ id: "bob-trade-1", traderId: "bob", traderHandle: "bob", traderDisplayName: "Bob Trader", marketKind: "prediction", side: "buy_yes", sharesOrSize: 2000, priceCents: 50, notionalCents: 1000, createdAt: Date.now() - 30_000 }],
      }));
  });

  await loadProfileTrades("bob");
  expect(getStoreSnapshot().profileTradesLoadFailed).toBe(true);

  await loadProfileTrades("bob");

  const s = getStoreSnapshot();
  expect(s.profileTradesLoadFailed).toBe(false);
  expect(s.profileTrades.map((t) => t.id)).toEqual(["bob-trade-1"]);
});

it('A successful empty Trades tab load stays a genuine empty list, not a load failure (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  stubFetchUrl(() => Promise.resolve(Response.json({ trades: [] })));

  await loadProfileTrades("bob");

  const s = getStoreSnapshot();
  expect(s.profileTrades).toEqual([]);
  expect(s.profileTradesLoadFailed).toBe(false);
});

it('A failed first Likes tab load is marked as a load failure instead of an empty likes list (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  stubFetchUrl(() => failedResponse("Likes unavailable"));

  await loadProfileLikes("bob");

  const s = getStoreSnapshot();
  expect(s.profileLikesLoading).toBe(false);
  expect(s.profileLikes).toEqual([]);
  expect(s.profileLikesLoadFailed).toBe(true);
});

it('Retrying after a failed first Likes tab load clears the failure and shows the liked posts (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  let calls = 0;
  stubFetchUrl(() => {
    calls += 1;
    return calls === 1
      ? failedResponse("Likes unavailable")
      : Promise.resolve(Response.json({
        items: [postRaw({ id: "liked-1", authorId: "carol", authorHandle: "carol", authorDisplayName: "Carol" })],
        nextCursor: null,
      }));
  });

  await loadProfileLikes("bob");
  expect(getStoreSnapshot().profileLikesLoadFailed).toBe(true);

  await loadProfileLikes("bob");

  const s = getStoreSnapshot();
  expect(s.profileLikesLoadFailed).toBe(false);
  expect(s.profileLikes.map((p) => p.card.id)).toEqual(["liked-1"]);
});

it('A successful empty Likes tab load stays a genuine empty list, not a load failure (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  stubFetchUrl(() => Promise.resolve(Response.json({ items: [], nextCursor: null })));

  await loadProfileLikes("bob");

  const s = getStoreSnapshot();
  expect(s.profileLikes).toEqual([]);
  expect(s.profileLikesLoadFailed).toBe(false);
});

it('A successful Replies tab load shows the replies with no failure notice (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  stubFetchUrl(() => Promise.resolve(Response.json({
    items: [postRaw({ id: "bob-reply", authorId: "bob", authorHandle: "bob", authorDisplayName: "Bob Trader", replyToPostId: "post-x" })],
    nextCursor: null,
  })));

  await loadProfileReplies("bob");

  expect(getStoreSnapshot().profileReplies.map((p) => p.card.id)).toEqual(["bob-reply"]);
  expect(getStoreSnapshot().errorMessage).toBeNull();
});

it('A Replies load that fails after leaving the profile stays silent (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openBobProfile();
  let resolveFetch: (res: Response) => void = () => undefined;
  stubFetchUrl(() => new Promise<Response>((settle) => { resolveFetch = settle; }));

  const pending = loadProfileReplies("bob");
  setStoreState({ route: "Home", profileHandle: null, profileBundle: null });
  resolveFetch(Response.json({ message: "Replies unavailable" }, { status: 500 }));
  await pending;

  expect(getStoreSnapshot().errorMessage).toBeNull();
});
