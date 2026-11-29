// @vitest-environment happy-dom
// spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave"
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { deleteGroupChat, leaveGroupChat } from "../src/web/store-world.ts";
import { makeSeedGroupChat, makeViewerSession, seedChatsRouteState, stubFetchByUrl } from "./app-test-helpers.tsx";

const alice = makeViewerSession({ displayName: "Alice" });
const carol = makeViewerSession({ accountId: "carol", handle: "carol", displayName: "Carol" });

const carolMessage = {
  id: "m-carol",
  senderName: "Bob",
  senderHandle: "bob",
  isNpc: false,
  isOwn: false,
  timestamp: "now",
  content: "carol thread",
  reactions: [],
};

function makeGate(): { promise: Promise<void>; release: () => void } {
  let release: () => void = () => {};
  const promise = new Promise<void>((resolve) => { release = resolve; });
  return { promise, release };
}

function stubHeldLeave(gate: { promise: Promise<void> }, leaveStatus = 200): void {
  stubFetchByUrl(async (url, init) => {
    if (url.pathname === "/api/chats/chat-1/leave" && init?.method === "POST") {
      await gate.promise;
      return leaveStatus === 200
        ? Response.json({ ok: true })
        : Response.json({ message: "Leave failed" }, { status: leaveStatus });
    }
    if (url.pathname === "/api/chats") return Response.json({ chats: [] });
    if (url.pathname === "/api/chats/invites") return Response.json({ invites: [] });
    return Response.json({}, { status: 404 });
  }, "http://localhost");
}

function switchToCarolViewingGroup(): void {
  seedChatsRouteState(carol, [makeSeedGroupChat()], "chat-1");
  setStoreState({ chatMessages: [carolMessage] });
}

beforeEach(() => {
  seedChatsRouteState(alice, [makeSeedGroupChat()], "chat-1");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("does not clear the next account's open group when a leave reply lands after an account switch (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  const gate = makeGate();
  stubHeldLeave(gate);
  const leaving = leaveGroupChat("chat-1");
  switchToCarolViewingGroup();
  gate.release();
  const ok = await leaving;
  const s = getStoreSnapshot();
  expect(ok).toBe(false);
  expect(s.viewer?.accountId).toBe("carol");
  expect(s.selectedChatId).toBe("chat-1");
  expect(s.chatMessages).toEqual([carolMessage]);
  expect(s.statusMessage).toBeNull();
  expect(s.errorMessage).toBeNull();
});

it("does not show the previous account's leave failure to the next account (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  const gate = makeGate();
  stubHeldLeave(gate, 500);
  const leaving = leaveGroupChat("chat-1");
  switchToCarolViewingGroup();
  gate.release();
  const ok = await leaving;
  const s = getStoreSnapshot();
  expect(ok).toBe(false);
  expect(s.selectedChatId).toBe("chat-1");
  expect(s.chatMessages).toEqual([carolMessage]);
  expect(s.errorMessage).toBeNull();
  expect(s.statusMessage).toBeNull();
});

it("does not notify after sign-out when a delete reply lands (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  stubFetchByUrl((url, init) => {
    if (url.pathname === "/api/chats/chat-1" && init?.method === "DELETE") {
      setStoreState({ viewer: null, chats: [], selectedChatId: null, chatMessages: [], statusMessage: null, errorMessage: null, toasts: [] });
      return Promise.resolve(Response.json({ ok: true }));
    }
    return Promise.resolve(Response.json({}, { status: 404 }));
  }, "http://localhost");
  const ok = await deleteGroupChat("chat-1");
  const s = getStoreSnapshot();
  expect(ok).toBe(false);
  expect(s.statusMessage).toBeNull();
  expect(s.errorMessage).toBeNull();
});

it("clears the selection and notifies when the same account leaves (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  const gate = makeGate();
  stubHeldLeave(gate);
  gate.release();
  const ok = await leaveGroupChat("chat-1");
  const s = getStoreSnapshot();
  expect(ok).toBe(true);
  expect(s.statusMessage).toBe("Left group chat.");
  expect(s.errorMessage).toBeNull();
});

it("shows the failure when the same account's leave fails (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  const gate = makeGate();
  stubHeldLeave(gate, 500);
  gate.release();
  const ok = await leaveGroupChat("chat-1");
  const s = getStoreSnapshot();
  expect(ok).toBe(false);
  expect(s.errorMessage).toBe("Leave failed");
  expect(s.selectedChatId).toBe("chat-1");
});
