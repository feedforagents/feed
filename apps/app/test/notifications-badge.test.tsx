// @vitest-environment happy-dom
// spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { reconnectRealtime } from "../src/web/store.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { deletePost, loadChatMessages, loadNotifications, toggleBlock } from "../src/web/store-world.ts";
import { decodeNotifications } from "../src/web/types.ts";
import { eventSources, flush, installAppTestLifecycle, installMockNetwork, makeViewerSession, mountApp } from "./app-test-helpers.tsx";

const opened: Root[] = [];

installAppTestLifecycle(opened, () => {
  mockState.uiMode = "game";
  mockState.notificationsOverride = null;
  mockState.markReadCalls = 0;
  mockState.server = null;
  mockState.postDelete = null;
  setStoreState({ viewer: null, notifications: [], unreadNotifications: 0, route: "Home" });
});

const viewer = (uiMode: "game" | "social") => ({
  accountId: "acct-player-1",
  handle: "alice",
  displayName: "Alice Trader",
  bio: "",
  avatarUrl: null,
  bannerUrl: null,
  phoneLast2: "01",
  uiMode,
  balanceCents: 10500,
  startingGrantCents: 10000,
  isAdmin: false,
  isReviewer: true,
  agentGrant: null,
});

const gameNotifications = {
  notifications: [
    { id: "notif-follow", kind: "follow", actorHandle: "bob", actorName: "Bob", title: "Bob followed you", read: false, createdAt: Date.now() - 60_000 },
    { id: "notif-market", kind: "market_resolved", marketId: "seed-market-1", title: "Market resolved", read: false, createdAt: Date.now() - 30_000 },
    { id: "notif-follow-read", kind: "follow", actorHandle: "bob", actorName: "Bob", title: "Bob followed you", read: true, createdAt: Date.now() - 120_000 },
  ],
  unreadCount: 2,
};

const socialNotifications = {
  notifications: [
    { id: "notif-follow", kind: "follow", actorHandle: "bob", actorName: "Bob", title: "Bob followed you", read: false, createdAt: Date.now() - 60_000 },
    { id: "notif-follow-read", kind: "follow", actorHandle: "bob", actorName: "Bob", title: "Bob followed you", read: true, createdAt: Date.now() - 120_000 },
  ],
  unreadCount: 1,
};

const mockState = {
  uiMode: "game" as "game" | "social",
  notificationsOverride: null as { notifications: unknown[]; unreadCount: number } | null,
  markReadCalls: 0,
  server: null as { rows: ServerRow[]; bobBlocked: boolean } | null,
  postDelete: null as { status: number; deleted: Set<string>; pastPage: number; loads: number; failLoadsAfter?: number } | null,
};

interface ServerRow {
  readonly id: string;
  readonly kind: string;
  readonly actorHandle: string;
  readonly chatId?: string;
  read: boolean;
}

function serverRows(count: number, kind: string, chatId?: string): ServerRow[] {
  return [
    ...Array.from({ length: count }, (_, i) => ({ id: `bob-${kind}-${i}`, kind, actorHandle: "bob", chatId, read: false })),
    { id: "carol-follow", kind: "follow", actorHandle: "carol", read: false },
  ];
}

function respondFromServer(path: string, method: string): unknown {
  const server = mockState.server;
  if (!server) return undefined;
  const visible = server.rows.filter((row) => !(server.bobBlocked && row.actorHandle === "bob"));
  if (path === "/api/notifications") {
    return {
      notifications: visible.slice(0, 50).map((row) => ({ ...row, actorName: row.actorHandle, title: row.kind, createdAt: 1 })),
      unreadCount: visible.filter((row) => !row.read).length,
    };
  }
  if (path === "/api/chats/chat-1/messages") {
    return { messages: [{ id: "m1", senderId: "bob", senderKind: "user", senderHandle: "bob", senderDisplayName: "Bob", content: "hi", createdAt: 2, reactions: [] }] };
  }
  if (path === "/api/chats/chat-1/read") {
    for (const row of server.rows) if (row.chatId === "chat-1") row.read = true;
    return { chatId: "chat-1", accountId: "acct-player-1", lastReadAt: 2, unreadCount: 0 };
  }
  if (path === "/api/users/bob/block") {
    server.bobBlocked = method !== "DELETE";
    return { blocked: server.bobBlocked };
  }
  return undefined;
}

const postNotifications = [
  { id: "like-gone", kind: "like", actorHandle: "bob", actorName: "Bob", postId: "post-gone", title: "Liked your post", read: false, createdAt: 5 },
  { id: "like-gone-read", kind: "like", actorHandle: "carol", actorName: "Carol", postId: "post-gone", title: "Liked your post", read: true, createdAt: 4 },
  { id: "reply-gone", kind: "reply", actorHandle: "bob", actorName: "Bob", postId: "reply-gone", title: "New reply", read: false, createdAt: 3 },
  { id: "like-kept", kind: "like", actorHandle: "carol", actorName: "Carol", postId: "post-kept", title: "Liked your post", read: false, createdAt: 2 },
  { id: "follow-kept", kind: "follow", actorHandle: "dave", actorName: "Dave", title: "Dave followed you", read: false, createdAt: 1 },
];
const allPostNotificationIds = postNotifications.map((n) => n.id);

function respondPostDelete(path: string, method: string): unknown {
  const postDelete = mockState.postDelete;
  if (!postDelete) return undefined;
  if (path === "/api/notifications") {
    postDelete.loads += 1;
    if (postDelete.failLoadsAfter !== undefined && postDelete.loads > postDelete.failLoadsAfter) return Response.json({ error: "unavailable" }, { status: 500 });
    const visible = postNotifications.filter((n) => !n.postId || !postDelete.deleted.has(n.postId));
    const pastPage = postDelete.deleted.has("post-gone") ? 0 : postDelete.pastPage;
    return { notifications: visible, unreadCount: visible.filter((n) => !n.read).length + pastPage };
  }
  if (method !== "DELETE" || !path.startsWith("/api/posts/")) return undefined;
  if (postDelete.status !== 200) return Response.json({ error: "unavailable" }, { status: postDelete.status });
  const postId = path.slice("/api/posts/".length);
  postDelete.deleted.add(postId);
  return { postId, deleted: true, replyToPostId: null, parentReplyCount: null };
}

function respond(path: string, _url?: URL, init?: RequestInit): unknown {
  const fromPostDelete = respondPostDelete(path, init?.method ?? "GET");
  if (fromPostDelete !== undefined) return fromPostDelete;
  const fromServer = respondFromServer(path, init?.method ?? "GET");
  if (fromServer !== undefined) return fromServer;
  if (path === "/api/auth/me") {
    return {
      authenticated: true,
      viewer: viewer(mockState.uiMode),
      acceptedCountries: ["+1", "+44"],
      publicAppUrl: window.location.origin,
      devSmsCodeEnabled: true,
    };
  }
  if (path === "/api/notifications") {
    return mockState.notificationsOverride ?? (mockState.uiMode === "game" ? gameNotifications : socialNotifications);
  }
  if (path === "/api/notifications/read") {
    mockState.markReadCalls += 1;
    return { markedCount: 1, unreadCount: 0 };
  }
  return undefined;
}

function notificationBadgeText(container: HTMLElement): string | null {
  const buttons = [...container.querySelectorAll("button")].filter((button) =>
    button.textContent?.includes("Notifications"),
  );
  for (const button of buttons) {
    const badge = [...button.querySelectorAll("span")].find((span) => /^\d+\+?$/.test(span.textContent?.trim() ?? ""));
    if (badge?.textContent) return badge.textContent.trim();
  }
  return null;
}

function unreadRowCount(container: HTMLElement): number {
  return [...container.querySelectorAll("span.sr-only")].filter((span) => span.textContent === "Unread").length;
}

function markAllReadButton(container: HTMLElement): HTMLButtonElement | undefined {
  return [...container.querySelectorAll<HTMLButtonElement>("button")].find((button) =>
    button.textContent?.includes("Mark all read"),
  );
}

async function emitSse(type: string): Promise<void> {
  act(() => {
    eventSources.at(-1)?.dispatchEvent(new MessageEvent(type, { data: {} }));
  });
  await flush();
}

it('notification badge follows a mode change through a refetch and shows the server total past one page, also after a chat read and a block (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")', async () => {
  installMockNetwork(respond);
  const { container } = await mountApp(opened);
  await flush();

  const before = getStoreSnapshot();
  expect(before.viewer?.uiMode).toBe("game");
  expect(before.notifications).toHaveLength(3);
  expect(before.unreadNotifications).toBe(2);
  expect(notificationBadgeText(container)).toBe("2");

  await act(() => Promise.resolve(setStoreState({ route: "Notifications" })));
  await flush();

  expect(container.querySelector("h1")?.textContent).toBe("Notifications");
  expect(container.textContent).toContain("Market resolved");
  expect(unreadRowCount(container)).toBe(2);
  expect(notificationBadgeText(container)).toBe("2");

  mockState.uiMode = "social";
  await emitSse("world.tick");

  const after = getStoreSnapshot();
  expect(after.viewer?.uiMode).toBe("social");
  expect(after.notifications).toHaveLength(2);
  expect(after.unreadNotifications).toBe(1);
  expect(container.textContent).not.toContain("Market resolved");
  expect(unreadRowCount(container)).toBe(1);
  expect(notificationBadgeText(container)).toBe("1");

  mockState.notificationsOverride = {
    notifications: Array.from({ length: 50 }, (_, i) => ({
      id: `notif-follow-${i}`,
      kind: "follow",
      actorHandle: "bob",
      actorName: "Bob",
      title: "Bob followed you",
      read: false,
      createdAt: Date.now() - 60_000 - i,
    })),
    unreadCount: 150,
  };
  await emitSse("notification.created");

  const paged = getStoreSnapshot();
  expect(paged.notifications).toHaveLength(50);
  expect(paged.unreadNotifications).toBe(150);
  expect(notificationBadgeText(container)).toBe("99+");

  const expectBadge = (count: number) => {
    expect(getStoreSnapshot().unreadNotifications).toBe(count);
    expect(notificationBadgeText(container)).toBe(String(count));
  };

  mockState.server = { rows: serverRows(60, "chat_message", "chat-1"), bobBlocked: false };
  await emitSse("notification.created");
  expectBadge(61);
  await act(() => Promise.resolve(setStoreState({ selectedChatId: "chat-1" })));
  await act(() => loadChatMessages("chat-1"));
  await flush();
  expectBadge(1);

  mockState.server = { rows: serverRows(60, "like"), bobBlocked: false };
  await emitSse("notification.created");
  expectBadge(61);
  await act(() => toggleBlock("bob", false));
  await flush();
  expectBadge(1);
  await act(() => toggleBlock("bob", true));
  await flush();
  expectBadge(61);
});

async function seedNotificationsRoute(raw: unknown): Promise<void> {
  const seeded = decodeNotifications(raw);
  await act(() =>
    Promise.resolve(
      setStoreState({
        viewer: makeViewerSession(),
        notifications: seeded.items,
        unreadNotifications: seeded.unreadCount,
        route: "Notifications",
      }),
    ),
  );
  await flush();
}

it.each([
  { name: "the viewer deletes a liked post", postId: "post-gone", via: "delete", status: 200, pastPage: 0, ids: ["reply-gone", "like-kept", "follow-kept"], unread: 3, loads: 0 },
  { name: "more unread likes on the deleted post sit past the loaded page", postId: "post-gone", via: "delete", status: 200, pastPage: 10, ids: ["reply-gone", "like-kept", "follow-kept"], unread: 3, loads: 1 },
  { name: "a live event says another account deleted its reply", postId: "reply-gone", via: "event", status: 200, pastPage: 0, ids: ["like-gone", "like-gone-read", "like-kept", "follow-kept"], unread: 3, loads: 0 },
  { name: "the delete request fails", postId: "post-gone", via: "delete", status: 500, pastPage: 0, ids: allPostNotificationIds, unread: 4, loads: 0 },
  { name: "a live event deletes a post no notification points at", postId: "post-other", via: "event", status: 200, pastPage: 10, ids: allPostNotificationIds, unread: 14, loads: 0 },
])('notifications about a deleted post leave the list and the badge when $name (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")', async ({ postId, via, status, pastPage, ids, unread, loads }) => {
  mockState.postDelete = { status, deleted: new Set(), pastPage, loads: 0 };
  installMockNetwork(respond);
  const { container } = await mountApp(opened);
  await flush();
  await seedNotificationsRoute({ notifications: postNotifications, unreadCount: 4 + pastPage });
  mockState.postDelete.loads = 0;
  expect(notificationBadgeText(container)).toBe(String(4 + pastPage));
  expect(unreadRowCount(container)).toBe(4);

  if (via === "delete") {
    await act(() => deletePost(postId).then(() => undefined));
  } else {
    mockState.postDelete.deleted.add(postId);
    act(() => {
      reconnectRealtime();
      eventSources.at(-1)?.dispatchEvent(new MessageEvent("post.deleted", { data: JSON.stringify({ postId, authorId: "bob" }) }));
    });
  }
  await flush();

  expect({
    ids: getStoreSnapshot().notifications.map((n) => n.item.id),
    unread: getStoreSnapshot().unreadNotifications,
    badge: notificationBadgeText(container),
    unreadRows: unreadRowCount(container),
    loads: mockState.postDelete.loads,
  }).toEqual({ ids, unread, badge: String(unread), unreadRows: Math.min(unread, 4), loads });
});

it.each([
  { name: "the viewer deletes the post", via: "delete", seed: ["follow-kept"], deletes: ["post-gone"], failReload: false, ids: ["reply-gone", "like-kept", "follow-kept"], unread: 3 },
  { name: "a live event deletes the post", via: "event", seed: ["follow-kept"], deletes: ["post-gone"], failReload: false, ids: ["reply-gone", "like-kept", "follow-kept"], unread: 3 },
  { name: "a second delete discards the load and the reload fails", via: "event", seed: ["reply-gone", "follow-kept"], deletes: ["post-gone", "reply-gone"], failReload: true, ids: ["like-kept", "follow-kept"], unread: 2 },
])('a notifications load that started before a post was deleted does not bring back its notifications when $name (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")', async ({ via, seed, deletes, failReload, ids, unread }) => {
  mockState.postDelete = { status: 200, deleted: new Set(), pastPage: 0, loads: 0 };
  installMockNetwork(respond);
  const { container } = await mountApp(opened);
  await flush();
  const seeded = postNotifications.filter((n) => seed.includes(n.id));
  await seedNotificationsRoute({ notifications: seeded, unreadCount: seeded.length });
  mockState.postDelete.loads = 0;
  if (failReload) mockState.postDelete.failLoadsAfter = 1;

  const inFlight = loadNotifications();
  for (const postId of deletes) {
    if (via === "delete") {
      await act(() => deletePost(postId).then(() => undefined));
    } else {
      mockState.postDelete.deleted.add(postId);
      act(() => {
        if (eventSources.length === 0) reconnectRealtime();
        eventSources.at(-1)?.dispatchEvent(new MessageEvent("post.deleted", { data: JSON.stringify({ postId, authorId: "alice" }) }));
      });
    }
  }
  await act(() => inFlight);
  await flush();

  expect({
    ids: getStoreSnapshot().notifications.map((n) => n.item.id),
    unread: getStoreSnapshot().unreadNotifications,
    badge: notificationBadgeText(container),
  }).toEqual({ ids, unread, badge: String(unread) });
});

it('mark all read stays available while an unread notification sits past the loaded page (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")', async () => {
  mockState.notificationsOverride = {
    notifications: Array.from({ length: 50 }, (_, i) => ({
      id: `notif-follow-${i}`,
      kind: "follow",
      actorHandle: "bob",
      actorName: "Bob",
      title: "Bob followed you",
      read: true,
      createdAt: Date.now() - 60_000 - i,
    })),
    unreadCount: 1,
  };
  installMockNetwork(respond);
  const { container } = await mountApp(opened);
  await flush();

  await seedNotificationsRoute(mockState.notificationsOverride);

  expect(getStoreSnapshot().notifications).toHaveLength(50);
  expect(getStoreSnapshot().unreadNotifications).toBe(1);
  expect(notificationBadgeText(container)).toBe("1");
  expect(unreadRowCount(container)).toBe(0);

  const button = markAllReadButton(container);
  expect(button?.disabled).toBe(false);

  await act(() => Promise.resolve(button?.click()));
  await flush();

  expect(mockState.markReadCalls).toBe(1);
  expect(getStoreSnapshot().unreadNotifications).toBe(0);
  expect(notificationBadgeText(container)).toBeNull();
  expect(markAllReadButton(container)?.disabled).toBe(true);
});

it('opening a perp liquidation notification lands on its perp market (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")', async () => {
  installMockNetwork(respond);
  const { container } = await mountApp(opened);
  await flush();

  await seedNotificationsRoute({
    notifications: [
      {
        id: "notif-liq",
        kind: "perp_liquidated",
        ticker: "BTC",
        isGameOnly: true,
        title: "$BTC Long position liquidated",
        body: "Your 5x $BTC Long position was liquidated at 100.00 pts.",
        read: false,
        createdAt: Date.now() - 60_000,
      },
    ],
    unreadCount: 1,
  });

  expect(container.textContent).toContain("$BTC Long position liquidated");

  const pressTab = async (label: string) => {
    const tab = [...container.querySelectorAll<HTMLButtonElement>("button")].find((button) =>
      button.textContent?.trim() === label,
    );
    await act(() =>
      Promise.resolve(tab?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }))),
    );
    await flush();
  };
  await pressTab("Mentions");
  expect(container.textContent).not.toContain("$BTC Long position liquidated");

  await pressTab("All");

  const titleButton = [...container.querySelectorAll<HTMLButtonElement>("button")].find((button) =>
    button.textContent?.includes("$BTC Long position liquidated"),
  );
  expect(titleButton).toBeDefined();
  await act(() => Promise.resolve(titleButton?.click()));
  await flush();

  expect(mockState.markReadCalls).toBe(1);
  expect(getStoreSnapshot().route).toBe("Markets");
  expect(getStoreSnapshot().selectedTicker).toBe("BTC");
});
