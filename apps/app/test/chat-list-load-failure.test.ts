// spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions"
import { afterEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadChats } from "../src/web/store-world.ts";
import { aliceViewer, makeBobChatSummary, resetModerationStore } from "./moderation-fixtures.ts";

afterEach(() => {
  vi.unstubAllGlobals();
  resetModerationStore();
  setStoreState({ chats: [], selectedChatId: null, chatsLoading: false, chatsLoadFailed: false, errorMessage: null });
});

function stubChatsFailure(): void {
  vi.stubGlobal("fetch", (input: RequestInfo | URL) => {
    const url = input instanceof URL ? input.href : typeof input === "string" ? input : input.url;
    if (url.startsWith("/api/chats/invites")) {
      return Promise.resolve(Response.json({ invites: [] }));
    }
    if (url.startsWith("/api/chats")) {
      return Promise.resolve(Response.json({ message: "Conversations unavailable" }, { status: 500 }));
    }
    return Promise.resolve(Response.json({}, { status: 404 }));
  });
}

function expectChats(chatIds: string[], error: string | null, failed: boolean): void {
  const after = getStoreSnapshot();
  expect({
    chats: after.chats.map((c) => c.id),
    loading: after.chatsLoading,
    failed: after.chatsLoadFailed,
    error: after.errorMessage,
  }).toEqual({
    chats: chatIds,
    loading: false,
    failed,
    error,
  });
}

it('A failed conversation list load on opening Messages reports the failure instead of an empty list (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', async () => {
  stubChatsFailure();
  setStoreState({
    viewer: aliceViewer,
    route: "Chats",
    chats: [],
    selectedChatId: null,
    chatsLoading: false,
    chatsLoadFailed: false,
    errorMessage: null,
  });

  await loadChats(true);

  expectChats([], "Conversations unavailable", true);
});

it('A failed conversation list refresh keeps the loaded conversations and reports the failure (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', async () => {
  stubChatsFailure();
  setStoreState({
    viewer: aliceViewer,
    route: "Chats",
    chats: [makeBobChatSummary()],
    selectedChatId: "chat-1",
    chatsLoading: false,
    chatsLoadFailed: false,
    errorMessage: null,
  });

  await loadChats(false);

  expectChats(["chat-1"], null, false);
});

  it('A failed first conversation list load sets the retry flag (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', async () => {
    stubChatsFailure();
    setStoreState({
      viewer: aliceViewer,
      route: "Chats",
      chats: [],
      selectedChatId: null,
      chatsLoading: false,
      chatsLoadFailed: false,
      errorMessage: null,
    });

    await loadChats(true);

    expectChats([], "Conversations unavailable", true);
  });

  it('A retry after a failed first conversation list load clears the retry flag (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', async () => {
    stubChatsFailure();
    setStoreState({
      viewer: aliceViewer,
      route: "Chats",
      chats: [],
      selectedChatId: null,
      chatsLoading: false,
      chatsLoadFailed: false,
      errorMessage: null,
    });

    await loadChats(true);

    expectChats([], "Conversations unavailable", true);
    vi.stubGlobal("fetch", (input: RequestInfo | URL) => {
      const url = input instanceof URL ? input.href : typeof input === "string" ? input : input.url;
      if (url.startsWith("/api/chats/invites")) {
        return Promise.resolve(Response.json({ invites: [] }));
      }
      if (url.startsWith("/api/chats/") && url.endsWith("/messages")) {
        return Promise.resolve(Response.json({ messages: [] }));
      }
      if (url.startsWith("/api/chats")) {
        return Promise.resolve(Response.json({ chats: [{ id: "chat-1", kind: "direct", title: "Bob", members: [] }] }));
      }
      return Promise.resolve(Response.json({}, { status: 404 }));
    });

    await loadChats(true);

    const after = getStoreSnapshot();
    expect(after.chats.map((c) => c.id)).toEqual(["chat-1"]);
    expect(after.chatsLoadFailed).toBe(false);
  });

  it('A failed conversation list refresh over a loaded list leaves the retry flag unset (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', async () => {
    stubChatsFailure();
    setStoreState({
      viewer: aliceViewer,
      route: "Chats",
      chats: [makeBobChatSummary()],
      selectedChatId: "chat-1",
      chatsLoading: false,
      chatsLoadFailed: false,
      errorMessage: null,
    });

    await loadChats(false);

    expectChats(["chat-1"], null, false);
  });
