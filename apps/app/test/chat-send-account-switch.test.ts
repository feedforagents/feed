// spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { sendChatMessage } from "../src/web/store-world.ts";
import { installDeferredFetch, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer, makeBobChatSummary } from "./moderation-fixtures.ts";

const carolViewer = { ...aliceViewer, accountId: "carol", handle: "carol", displayName: "Carol Player" };

function seedAliceChat() {
  const pending = installDeferredFetch();
  setStoreState({
    viewer: aliceViewer,
    chats: [makeBobChatSummary()],
    selectedChatId: "chat-1",
    chatMessages: [],
    chatSending: false,
    statusMessage: null,
    errorMessage: null,
    toasts: [],
  });
  return pending;
}

function switchToCarol(): void {
  setStoreState({
    viewer: carolViewer,
    chats: [],
    selectedChatId: null,
    chatMessages: [],
    statusMessage: null,
    errorMessage: null,
    toasts: [],
  });
}

async function flushMicrotasks(): Promise<void> {
  for (let i = 0; i < 12; i++) await Promise.resolve();
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("chat message send after an account switch", () => {
  it('clears chatSending and skips chat reloads when the account switches before the send lands (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', async () => {
    const pending = seedAliceChat();
    const sending = sendChatMessage("chat-1", "hello bob");
    switchToCarol();
    pending.get("POST /api/chats/chat-1/messages")?.resolve(jsonResponse({ id: "msg-1" }));
    await flushMicrotasks();
    const triggeredChatsReload = pending.has("GET /api/chats");
    pending.get("GET /api/chats")?.resolve(jsonResponse({ chats: [] }));
    pending.get("GET /api/chats/invites")?.resolve(jsonResponse({ invites: [] }));
    const ok = await sending;

    const s = getStoreSnapshot();
    expect({
      ok,
      viewer: s.viewer?.accountId,
      chatSending: s.chatSending,
      error: s.errorMessage,
      triggeredChatsReload,
    }).toEqual({
      ok: true,
      viewer: "carol",
      chatSending: false,
      error: null,
      triggeredChatsReload: false,
    });
  });

  it('does not show the previous account send failure to the new account (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', async () => {
    const pending = seedAliceChat();
    const sending = sendChatMessage("chat-1", "hello bob");
    switchToCarol();
    pending.get("POST /api/chats/chat-1/messages")?.resolve(jsonResponse({ message: "Chat blocked" }, 403));
    const ok = await sending;

    const s = getStoreSnapshot();
    expect({
      ok,
      viewer: s.viewer?.accountId,
      chatSending: s.chatSending,
      error: s.errorMessage,
    }).toEqual({
      ok: false,
      viewer: "carol",
      chatSending: false,
      error: null,
    });
  });

  it('still refreshes the active thread when the account did not switch (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', async () => {
    const pending = seedAliceChat();
    const sending = sendChatMessage("chat-1", "hello bob");
    pending.get("POST /api/chats/chat-1/messages")?.resolve(jsonResponse({ id: "msg-1" }));
    await vi.waitFor(() => expect(pending.has("GET /api/chats/chat-1/messages")).toBe(true));
    pending.get("GET /api/chats/chat-1/messages")?.resolve(jsonResponse({ messages: [] }));
    pending.get("GET /api/chats")?.resolve(jsonResponse({ chats: [] }));
    pending.get("GET /api/chats/invites")?.resolve(jsonResponse({ invites: [] }));
    const ok = await sending;

    expect({ ok, chatSending: getStoreSnapshot().chatSending, error: getStoreSnapshot().errorMessage }).toEqual({
      ok: true,
      chatSending: false,
      error: null,
    });
  });
});
