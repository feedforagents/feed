// spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering"
import { afterEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadNotifications, toggleBlock, toggleMute } from "../src/web/store-world.ts";
import { decodeChats, decodeNotifications } from "../src/web/types.ts";
import { aliceViewer, jsonPayload, resetModerationStore, stubFetchUrl } from "./moderation-fixtures.ts";

const seededPayload = {
  notifications: [
    { id: "bob-follow", kind: "follow", actorHandle: "bob", actorName: "Bob", title: "Bob followed you", read: false, createdAt: Date.now() - 60_000 },
    { id: "bob-like", kind: "like", actorHandle: "bob", actorName: "Bob", title: "Bob liked your post", read: false, createdAt: Date.now() - 50_000 },
    { id: "bob-follow-read", kind: "follow", actorHandle: "bob", actorName: "Bob", title: "Bob followed you", read: true, createdAt: Date.now() - 120_000 },
    { id: "carol-follow", kind: "follow", actorHandle: "carol", actorName: "Carol", title: "Carol followed you", read: false, createdAt: Date.now() - 30_000 },
  ],
  unreadCount: 3,
};

const erinViewer = { ...aliceViewer, accountId: "erin", handle: "erin", displayName: "Erin Fox" };

function seedNotifications(unreadCount = 3) {
  const decoded = decodeNotifications(seededPayload);
  setStoreState({
    viewer: aliceViewer,
    route: "Notifications",
    notifications: decoded.items,
    unreadNotifications: unreadCount,
    notificationsLoading: false,
    mutedAccounts: [],
    blockedAccounts: [],
    errorMessage: null,
  });
}

const notificationIds = () => getStoreSnapshot().notifications.map((n) => n.item.id);

function expectNotifications(ids: string[], unread: number) {
  expect({ ids: notificationIds(), unread: getStoreSnapshot().unreadNotifications }).toEqual({ ids, unread });
}

const notificationsUnavailable = () => Promise.resolve(jsonPayload({ error: "unavailable" }, 500));

function stubBobModeration(kind: "mute" | "block", notifications: () => Promise<Response>, moderation?: () => Promise<Response>) {
  stubFetchUrl((url) => {
    if (url.includes(`/api/users/bob/${kind}`)) return moderation ? moderation() : Promise.resolve(jsonPayload(kind === "mute" ? { muted: true } : { blocked: true }));
    if (url.startsWith("/api/notifications")) return notifications();
    return Promise.resolve(jsonPayload({}, 404));
  });
}

function makeGate() {
  let release: () => void = () => {};
  const promise = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { promise, release: () => release() };
}

function gatedFirstNotifications(firstPayload: unknown) {
  const gate = makeGate();
  let calls = 0;
  return {
    release: gate.release,
    respond: () => {
      calls += 1;
      return calls === 1 ? gate.promise.then(() => jsonPayload(firstPayload)) : notificationsUnavailable();
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetModerationStore();
  setStoreState({ notifications: [], unreadNotifications: 0, notificationsLoading: false, mutedAccounts: [], errorMessage: null, chats: [] });
});

it(`Muting an author hides their loaded notifications and badge count when the notifications reload fails (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")`, async () => {
  stubBobModeration("mute", notificationsUnavailable);
  seedNotifications();
  await toggleMute("bob", false);
  expectNotifications(["carol-follow"], 1);
});

it(`Blocking an author hides their loaded notifications and badge count when the notifications reload fails (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")`, async () => {
  stubBobModeration("block", notificationsUnavailable);
  seedNotifications();
  await toggleBlock("bob", false);
  expectNotifications(["carol-follow"], 1);
});

it(`A failed mute request leaves loaded notifications and the badge count unchanged (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")`, async () => {
  stubFetchUrl((url) => {
    if (url.includes("/api/users/bob/mute")) return Promise.resolve(jsonPayload({ error: "unavailable" }, 500));
    if (url.startsWith("/api/notifications")) return Promise.resolve(jsonPayload(seededPayload));
    return Promise.resolve(jsonPayload({}, 404));
  });
  seedNotifications();
  await toggleMute("bob", false);
  expectNotifications(["bob-follow", "bob-like", "bob-follow-read", "carol-follow"], 3);
});

it(`Muting an author keeps the server badge count when the notifications reload succeeds (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")`, async () => {
  stubBobModeration("mute", () =>
    Promise.resolve(jsonPayload({
      notifications: [
        { id: "carol-follow", kind: "follow", actorHandle: "carol", actorName: "Carol", title: "Carol followed you", read: false, createdAt: Date.now() - 30_000 },
      ],
      unreadCount: 3,
    })),
  );
  seedNotifications(5);
  await toggleMute("bob", false);
  await vi.waitFor(() => expect(getStoreSnapshot().notificationsLoading).toBe(false));
  expectNotifications(["carol-follow"], 3);
});

it(`A notifications reload started before a mute does not resurrect the muted author's notifications when it lands after the mute (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")`, async () => {
  const gated = gatedFirstNotifications(seededPayload);
  stubBobModeration("mute", gated.respond);
  seedNotifications();
  const inFlight = loadNotifications();
  await toggleMute("bob", false);
  expect(notificationIds()).toEqual(["carol-follow"]);
  gated.release();
  await inFlight;
  expectNotifications(["carol-follow"], 1);
});

it(`A notifications reload started before a mute does not add a new notification from the muted author when it lands after the mute (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")`, async () => {
  const withNewBob = {
    notifications: [
      ...seededPayload.notifications,
      { id: "bob-new", kind: "follow", actorHandle: "bob", actorName: "Bob", title: "Bob followed you", read: false, createdAt: Date.now() - 5_000 },
    ],
    unreadCount: 4,
  };
  const gated = gatedFirstNotifications(withNewBob);
  stubBobModeration("mute", gated.respond);
  seedNotifications();
  const inFlight = loadNotifications();
  await toggleMute("bob", false);
  gated.release();
  await inFlight;
  await vi.waitFor(() => expect(getStoreSnapshot().notificationsLoading).toBe(false));
  expectNotifications(["carol-follow"], 1);
});

it(`A mute response that returns after another account signs in does not remove that account's notifications (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")`, async () => {
  const gate = makeGate();
  stubBobModeration("mute", notificationsUnavailable, () => gate.promise.then(() => jsonPayload({ muted: true })));
  seedNotifications();
  const pending = toggleMute("bob", false);
  const erinDecoded = decodeNotifications({
    notifications: [
      { id: "erin-bob", kind: "follow", actorHandle: "bob", actorName: "Bob", title: "Bob followed you", read: false, createdAt: Date.now() - 20_000 },
      { id: "erin-carol", kind: "follow", actorHandle: "carol", actorName: "Carol", title: "Carol followed you", read: false, createdAt: Date.now() - 10_000 },
    ],
    unreadCount: 2,
  });
  setStoreState({ viewer: erinViewer, notifications: erinDecoded.items, unreadNotifications: 2 });
  gate.release();
  await pending;
  await vi.waitFor(() => expect(getStoreSnapshot().notificationsLoading).toBe(false));
  expectNotifications(["erin-bob", "erin-carol"], 2);
});

const groupWithBob = (unreadCount: number) => ({ id: "group-1", kind: "group", title: "Desk", memberCount: 3, unreadCount, lastMessageAt: Date.now() });

it.each([
  { kind: "block", active: false, before: 2, after: 0 },
  { kind: "mute", active: false, before: 2, after: 0 },
  { kind: "block", active: true, before: 0, after: 2 },
  { kind: "mute", active: true, before: 0, after: 2 },
] as const)(`A $kind change (was active: $active) reloads the chat list so the chat unread badge equals the server count (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")`, async ({ kind, active, before, after }) => {
  stubFetchUrl((url) => {
    if (url.includes(`/api/users/bob/${kind}`)) return Promise.resolve(jsonPayload({}));
    if (url === "/api/chats") return Promise.resolve(jsonPayload({ chats: [groupWithBob(after)] }));
    if (url === "/api/chats/invites") return Promise.resolve(jsonPayload({ invites: [] }));
    return notificationsUnavailable();
  });
  seedNotifications();
  setStoreState({ chats: decodeChats({ chats: [groupWithBob(before)] }, "alice") });
  await (kind === "block" ? toggleBlock : toggleMute)("bob", active);
  await vi.waitFor(() => expect(getStoreSnapshot().chats.map((c) => c.unreadCount)).toEqual([after]));
});

it.each([
  { kind: "block", active: false, verb: "Blocked" },
  { kind: "mute", active: false, verb: "Muted" },
] as const)(`A $kind change shows an error notice when the chat list reload fails (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")`, async ({ kind, active, verb }) => {
  stubFetchUrl((url) => {
    if (url.includes(`/api/users/bob/${kind}`)) return Promise.resolve(jsonPayload({}));
    if (url === "/api/chats") return Promise.resolve(jsonPayload({ error: "unavailable" }, 500));
    if (url === "/api/chats/invites") return Promise.resolve(jsonPayload({ invites: [] }));
    if (url.startsWith("/api/notifications")) return Promise.resolve(jsonPayload(seededPayload));
    return Promise.resolve(jsonPayload({}, 404));
  });
  seedNotifications();
  setStoreState({ chats: decodeChats({ chats: [groupWithBob(2)] }, "alice") });
  await (kind === "block" ? toggleBlock : toggleMute)("bob", active);
  await vi.waitFor(() => expect(getStoreSnapshot().errorMessage).toBe(`${verb} @bob, but the chat list failed to refresh.`));
});
