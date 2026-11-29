// @vitest-environment happy-dom
// spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions"
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getStoreSnapshot } from "../src/web/store-core.ts";
import { startDirectChat } from "../src/web/store-world.ts";
import { makeRawDirectChat, makeViewerSession, seedChatSessionState, stubFetchByUrl } from "./app-test-helpers.tsx";

const alice = makeViewerSession({ displayName: "Alice" });
const carol = makeViewerSession({ accountId: "carol", handle: "carol", displayName: "Carol" });
const directChat = makeRawDirectChat("chat-2", "bob", "Bob");

function makeGate(): { promise: Promise<void>; release: () => void } {
  let release: () => void = () => {};
  const promise = new Promise<void>((resolve) => { release = resolve; });
  return { promise, release };
}

function chatTailResponse(url: URL): Response {
  if (url.pathname === "/api/chats/invites") return Response.json({ invites: [] });
  if (url.pathname === "/api/chats/chat-2/messages") return Response.json({ messages: [] });
  return url.pathname.endsWith("/read")
    ? Response.json({ unreadCount: 0 })
    : Response.json({}, { status: 404 });
}

function stubHeldDirect(gate: { promise: Promise<void> }, directStatus = 201): void {
  stubFetchByUrl(async (url, init) => {
    if (url.pathname === "/api/chats/direct" && init?.method === "POST") {
      await gate.promise;
      return directStatus === 201
        ? Response.json({ chat: directChat }, { status: 201 })
        : Response.json({ message: "Direct chat failed" }, { status: directStatus });
    }
    if (url.pathname === "/api/chats") return Response.json({ chats: [directChat] });
    return chatTailResponse(url);
  }, "http://localhost");
}

async function directReplyAfterSwitch(directStatus = 201): Promise<boolean> {
  const gate = makeGate();
  stubHeldDirect(gate, directStatus);
  const opening = startDirectChat("bob");
  seedChatSessionState(carol, "Home");
  gate.release();
  return opening;
}

function stubHeldChats(gate: { promise: Promise<void> }, onChatsRequested: () => void): void {
  stubFetchByUrl(async (url, init) => {
    if (url.pathname === "/api/chats/direct" && init?.method === "POST") {
      return Response.json({ chat: directChat }, { status: 201 });
    }
    if (url.pathname === "/api/chats") {
      onChatsRequested();
      await gate.promise;
      return Response.json({ chats: [directChat] });
    }
    return chatTailResponse(url);
  }, "http://localhost");
}

beforeEach(() => {
  window.history.replaceState(null, "", "/profile/bob");
  seedChatSessionState(alice, "Profile");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("does not open the previous account's DM when the creation reply lands after an account switch (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
  const opened = await directReplyAfterSwitch();

  const s = getStoreSnapshot();
  expect(opened).toBe(false);
  expect(s.route).toBe("Home");
  expect(s.selectedChatId).toBeNull();
  expect(s.chats).toEqual([]);
  expect(s.chatMessages).toEqual([]);
  expect(s.errorMessage).toBeNull();
});

it("does not open the previous account's DM when the session switches while the chat list reloads (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
  const gate = makeGate();
  let chatsRequested = false;
  stubHeldChats(gate, () => { chatsRequested = true; });
  const opening = startDirectChat("bob");
  await vi.waitFor(() => expect(chatsRequested).toBe(true));
  seedChatSessionState(carol, "Home");
  gate.release();
  const opened = await opening;

  const s = getStoreSnapshot();
  expect(opened).toBe(false);
  expect(s.route).toBe("Home");
  expect(s.chatThreadOpen).toBe(false);
  expect(s.errorMessage).toBeNull();
});

it("does not show the previous account's DM failure when the refusal lands after an account switch (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
  const opened = await directReplyAfterSwitch(500);

  const s = getStoreSnapshot();
  expect(opened).toBe(false);
  expect(s.route).toBe("Home");
  expect(s.selectedChatId).toBeNull();
  expect(s.errorMessage).toBeNull();
});
