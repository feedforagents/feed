// @vitest-environment happy-dom
// spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions"
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { startDirectChat } from "../src/web/store-world.ts";
import { makeRawDirectChat, makeViewerSession, stubFetchByUrl } from "./app-test-helpers.tsx";

const alice = makeViewerSession({ displayName: "Alice" });
const carol = makeViewerSession({ accountId: "carol", handle: "carol", displayName: "Carol" });
const directChat = makeRawDirectChat("chat-2", "bob", "Bob");

function makeGate(): { promise: Promise<void>; release: () => void } {
  let release: () => void = () => {};
  const promise = new Promise<void>((resolve) => { release = resolve; });
  return { promise, release };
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
    if (url.pathname === "/api/chats/invites") return Response.json({ invites: [] });
    if (url.pathname === "/api/chats/chat-2/messages") return Response.json({ messages: [] });
    return url.pathname.endsWith("/read")
      ? Response.json({ unreadCount: 0 })
      : Response.json({}, { status: 404 });
  }, "http://localhost");
}

function completeAccountSwitch(): void {
  setStoreState({
    viewer: carol,
    route: "Home",
    chats: [],
    selectedChatId: null,
    chatMessages: [],
    alphaInvites: [],
    errorMessage: null,
    statusMessage: null,
    toasts: [],
  });
}

beforeEach(() => {
  window.history.replaceState(null, "", "/profile/bob");
  setStoreState({
    viewer: alice,
    route: "Profile",
    chats: [],
    selectedChatId: null,
    chatMessages: [],
    errorMessage: null,
    statusMessage: null,
    toasts: [],
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("does not open the previous account's DM when the creation reply lands after an account switch (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
  const gate = makeGate();
  stubHeldDirect(gate);

  const opening = startDirectChat("bob");
  completeAccountSwitch();
  gate.release();
  const opened = await opening;

  const s = getStoreSnapshot();
  expect(opened).toBe(false);
  expect(s.route).toBe("Home");
  expect(s.selectedChatId).toBeNull();
  expect(s.chats).toEqual([]);
  expect(s.chatMessages).toEqual([]);
  expect(s.errorMessage).toBeNull();
});

it("does not show the previous account's DM failure when the refusal lands after an account switch (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
  const gate = makeGate();
  stubHeldDirect(gate, 500);

  const opening = startDirectChat("bob");
  completeAccountSwitch();
  gate.release();
  const opened = await opening;

  const s = getStoreSnapshot();
  expect(opened).toBe(false);
  expect(s.route).toBe("Home");
  expect(s.selectedChatId).toBeNull();
  expect(s.errorMessage).toBeNull();
});
