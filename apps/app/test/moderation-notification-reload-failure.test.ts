// spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering"
import { afterEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadNotifications, toggleBlock, toggleMute } from "../src/web/store-world.ts";
import { decodeNotifications } from "../src/web/types.ts";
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

afterEach(() => {
  vi.unstubAllGlobals();
  resetModerationStore();
  setStoreState({ notifications: [], unreadNotifications: 0, notificationsLoading: false, mutedAccounts: [], errorMessage: null });
});

it(`Muting an author hides their loaded notifications and badge count when the notifications reload fails (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")`, async () => {
  stubFetchUrl((url) => {
    if (url.includes("/api/users/bob/mute")) return Promise.resolve(jsonPayload({ muted: true }));
    if (url.startsWith("/api/notifications")) return Promise.resolve(jsonPayload({ error: "unavailable" }, 500));
    return Promise.resolve(jsonPayload({}, 404));
  });
  seedNotifications();
  await toggleMute("bob", false);
  const s = getStoreSnapshot();
  expect({ ids: notificationIds(), unread: s.unreadNotifications }).toEqual({
    ids: ["carol-follow"],
    unread: 1,
  });
});

it(`Blocking an author hides their loaded notifications and badge count when the notifications reload fails (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")`, async () => {
  stubFetchUrl((url) => {
    if (url.includes("/api/users/bob/block")) return Promise.resolve(jsonPayload({ blocked: true }));
    if (url.startsWith("/api/notifications")) return Promise.resolve(jsonPayload({ error: "unavailable" }, 500));
    return Promise.resolve(jsonPayload({}, 404));
  });
  seedNotifications();
  await toggleBlock("bob", false);
  const s = getStoreSnapshot();
  expect({ ids: notificationIds(), unread: s.unreadNotifications }).toEqual({
    ids: ["carol-follow"],
    unread: 1,
  });
});

it(`A failed mute request leaves loaded notifications and the badge count unchanged (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")`, async () => {
  stubFetchUrl((url) => {
    if (url.includes("/api/users/bob/mute")) return Promise.resolve(jsonPayload({ error: "unavailable" }, 500));
    if (url.startsWith("/api/notifications")) return Promise.resolve(jsonPayload(seededPayload));
    return Promise.resolve(jsonPayload({}, 404));
  });
  seedNotifications();
  await toggleMute("bob", false);
  const s = getStoreSnapshot();
  expect({ ids: notificationIds(), unread: s.unreadNotifications }).toEqual({
    ids: ["bob-follow", "bob-like", "bob-follow-read", "carol-follow"],
    unread: 3,
  });
});

it(`Muting an author keeps the server badge count when the notifications reload succeeds (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")`, async () => {
  stubFetchUrl((url) => {
    if (url.includes("/api/users/bob/mute")) return Promise.resolve(jsonPayload({ muted: true }));
    if (url.startsWith("/api/notifications")) {
      return Promise.resolve(jsonPayload({
        notifications: [
          { id: "carol-follow", kind: "follow", actorHandle: "carol", actorName: "Carol", title: "Carol followed you", read: false, createdAt: Date.now() - 30_000 },
        ],
        unreadCount: 3,
      }));
    }
    return Promise.resolve(jsonPayload({}, 404));
  });
  seedNotifications(5);
  await toggleMute("bob", false);
  await vi.waitFor(() => expect(getStoreSnapshot().notificationsLoading).toBe(false));
  const s = getStoreSnapshot();
  expect({ ids: notificationIds(), unread: s.unreadNotifications }).toEqual({
    ids: ["carol-follow"],
    unread: 3,
  });
});

it(`A notifications reload started before a mute does not resurrect the muted author's notifications when it lands after the mute (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")`, async () => {
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  let notificationsCalls = 0;
  stubFetchUrl((url) => {
    if (url.includes("/api/users/bob/mute")) return Promise.resolve(jsonPayload({ muted: true }));
    if (url.startsWith("/api/notifications")) {
      notificationsCalls += 1;
      if (notificationsCalls === 1) return gate.then(() => jsonPayload(seededPayload));
      return Promise.resolve(jsonPayload({ error: "unavailable" }, 500));
    }
    return Promise.resolve(jsonPayload({}, 404));
  });
  seedNotifications();
  const inFlight = loadNotifications();
  await toggleMute("bob", false);
  expect(notificationIds()).toEqual(["carol-follow"]);
  release();
  await inFlight;
  const s = getStoreSnapshot();
  expect({ ids: notificationIds(), unread: s.unreadNotifications }).toEqual({
    ids: ["carol-follow"],
    unread: 1,
  });
});
