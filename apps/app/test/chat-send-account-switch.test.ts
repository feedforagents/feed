// spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions"
import { afterEach, describe, expect, it, vi } from "vitest";
import { logout } from "../src/web/store-auth.ts";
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

async function signOutToCarol(pending: ReturnType<typeof installDeferredFetch>): Promise<void> {
  const signingOut = logout();
  pending.get("POST /api/auth/logout")?.resolve(jsonResponse({ ok: true }));
  let feedKey: string | undefined;
  await vi.waitFor(() => {
    feedKey = [...pending.keys()].find((key) => key.startsWith("GET /api/feed?"));
    expect(feedKey).toBeDefined();
  });
  pending.get(feedKey!)?.resolve(jsonResponse({ posts: [], nextCursor: null }));
  await signingOut;
  setStoreState({ viewer: carolViewer, statusMessage: null, errorMessage: null, toasts: [] });
}

async function flushMicrotasks(): Promise<void> {
  for (let i = 0; i < 12; i++) await Promise.resolve();
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("chat message send after an account switch", () => {
  it('resets chatSending on sign-out and skips chat reloads when the prior send lands later (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', async () => {
    const pending = seedAliceChat();
    const sending = sendChatMessage("chat-1", "hello bob");
    expect(getStoreSnapshot().chatSending).toBe(true);
    await signOutToCarol(pending);
    const chatSendingAfterSwitch = getStoreSnapshot().chatSending;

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
      chatSendingAfterSwitch,
      chatSending: s.chatSending,
      error: s.errorMessage,
      triggeredChatsReload,
    }).toEqual({
      ok: true,
      viewer: "carol",
      chatSendingAfterSwitch: false,
      chatSending: false,
      error: null,
      triggeredChatsReload: false,
    });
  });

  it('does not clobber the new account active chatSending flag or show prior errors (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', async () => {
    const pending = seedAliceChat();
    const aliceSend = sendChatMessage("chat-1", "hello bob");
    await signOutToCarol(pending);
    setStoreState({ selectedChatId: "chat-2" });

    const carolSend = sendChatMessage("chat-2", "hello from carol");
    expect(getStoreSnapshot().chatSending).toBe(true);

    pending.get("POST /api/chats/chat-1/messages")?.resolve(jsonResponse({ message: "Chat blocked" }, 403));
    const aliceOk = await aliceSend;
    const carolSendingAfterAliceSettled = getStoreSnapshot().chatSending;
    const carolErrorAfterAliceSettled = getStoreSnapshot().errorMessage;

    pending.get("POST /api/chats/chat-2/messages")?.resolve(jsonResponse({ id: "msg-2" }));
    await vi.waitFor(() => expect(pending.has("GET /api/chats/chat-2/messages")).toBe(true));
    pending.get("GET /api/chats/chat-2/messages")?.resolve(jsonResponse({ messages: [] }));
    pending.get("GET /api/chats")?.resolve(jsonResponse({ chats: [] }));
    pending.get("GET /api/chats/invites")?.resolve(jsonResponse({ invites: [] }));
    const carolOk = await carolSend;

    expect({
      aliceOk,
      carolOk,
      carolSendingAfterAliceSettled,
      carolErrorAfterAliceSettled,
      chatSendingAfterCarolSettled: getStoreSnapshot().chatSending,
      viewer: getStoreSnapshot().viewer?.accountId,
    }).toEqual({
      aliceOk: false,
      carolOk: true,
      carolSendingAfterAliceSettled: true,
      carolErrorAfterAliceSettled: null,
      chatSendingAfterCarolSettled: false,
      viewer: "carol",
    });
  });

async function settleSendWithReload(
  pending: ReturnType<typeof installDeferredFetch>,
  chatId: string,
  msgId: string,
  sending: Promise<boolean>,
): Promise<boolean> {
  pending.get(`POST /api/chats/${chatId}/messages`)?.resolve(jsonResponse({ id: msgId }));
  await vi.waitFor(() => expect(pending.has(`GET /api/chats/${chatId}/messages`)).toBe(true));
  pending.get(`GET /api/chats/${chatId}/messages`)?.resolve(jsonResponse({ messages: [] }));
  pending.get("GET /api/chats")?.resolve(jsonResponse({ chats: [] }));
  pending.get("GET /api/chats/invites")?.resolve(jsonResponse({ invites: [] }));
  return sending;
}

  it('still refreshes the active thread after the same account signs out and back in (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', async () => {
    const pending = seedAliceChat();
    const sending = sendChatMessage("chat-1", "hello bob");
    await signOutToCarol(pending);
    setStoreState({ viewer: aliceViewer, selectedChatId: "chat-1" });
    const ok = await settleSendWithReload(pending, "chat-1", "msg-1", sending);
    expect({ ok, chatSending: getStoreSnapshot().chatSending, error: getStoreSnapshot().errorMessage }).toEqual({
      ok: true,
      chatSending: false,
      error: null,
    });
  });

  it('still refreshes the active thread when the account did not switch (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', async () => {
    const pending = seedAliceChat();
    const ok = await settleSendWithReload(pending, "chat-1", "msg-1", sendChatMessage("chat-1", "hello bob"));
    expect({ ok, chatSending: getStoreSnapshot().chatSending, error: getStoreSnapshot().errorMessage }).toEqual({
      ok: true,
      chatSending: false,
      error: null,
    });
  });
});
