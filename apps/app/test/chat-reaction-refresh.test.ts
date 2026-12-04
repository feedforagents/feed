// @vitest-environment happy-dom
// spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions"
import { beforeEach, expect, it } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { reactToChatMessage } from "../src/web/store-world.ts";
import { makeViewerSession, stubFetchByUrl } from "./app-test-helpers.tsx";
import { makeBobChatSummary } from "./moderation-fixtures.ts";

const viewer = makeViewerSession({ displayName: "Alice" });

type ReactionSeed = { emoji: string; count: number; reacted: boolean };

function seedMessage(reactions: ReactionSeed[]) {
  return {
    id: "m1",
    senderName: "Bob",
    senderHandle: "bob",
    isNpc: false,
    isOwn: false,
    timestamp: "now",
    content: "hello",
    reactions,
  };
}

function switchViewerToBob() {
  setStoreState({
    viewer: makeViewerSession({ accountId: "bob", handle: "bob", displayName: "Bob" }),
    chats: [makeBobChatSummary()],
    selectedChatId: "chat-1",
    chatMessages: [seedMessage([])],
    toasts: [],
    errorMessage: null,
  });
}

async function reactAndExpectBobThreadUnchanged() {
  await reactToChatMessage("m1", "👍");
  const s = getStoreSnapshot();
  expect(s.viewer?.accountId).toBe("bob");
  expect(s.chatMessages[0]?.reactions).toEqual([]);
  return s;
}

let reactionPostResult: () => Response = () =>
  Response.json({ messageId: "m1", chatId: "chat-1", accountId: "alice", emoji: "👍", added: true });
let messagesGetResult: () => Response = () =>
  Response.json({ message: "Reload exploded" }, { status: 500 });

beforeEach(() => {
  reactionPostResult = () =>
    Response.json({ messageId: "m1", chatId: "chat-1", accountId: "alice", emoji: "👍", added: true });
  messagesGetResult = () => Response.json({ message: "Reload exploded" }, { status: 500 });
  stubFetchByUrl((url, init) => {
    switch (`${init?.method ?? "GET"} ${url.pathname}`) {
      case "POST /api/chats/chat-1/messages/m1/reactions":
        return Promise.resolve(reactionPostResult());
      case "GET /api/chats/chat-1/messages":
        return Promise.resolve(messagesGetResult());
      default:
        return Promise.resolve(
          url.pathname.endsWith("/read")
            ? Response.json({ unreadCount: 0 })
            : Response.json({}, { status: 404 }),
        );
    }
  }, "http://localhost");
  setStoreState({
    viewer,
    chats: [makeBobChatSummary()],
    selectedChatId: "chat-1",
    chatMessages: [seedMessage([])],
    toasts: [],
    errorMessage: null,
  });
});

it("shows an added reaction when the thread reload fails after the reaction commits (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
  await reactToChatMessage("m1", "👍");
  const s = getStoreSnapshot();
  expect(s.chatMessages[0]?.reactions).toEqual([{ emoji: "👍", count: 1, reacted: true }]);
});

it("shows a removed reaction when the thread reload fails after the reaction toggle commits (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
  reactionPostResult = () =>
    Response.json({ messageId: "m1", chatId: "chat-1", accountId: "alice", emoji: "👍", added: false });
  setStoreState({ chatMessages: [seedMessage([{ emoji: "👍", count: 2, reacted: true }])] });
  await reactToChatMessage("m1", "👍");
  const s = getStoreSnapshot();
  expect(s.chatMessages[0]?.reactions).toEqual([{ emoji: "👍", count: 1, reacted: false }]);
});

it("drops the reaction chip when the viewer's reaction was the only one and the reload fails (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
  reactionPostResult = () =>
    Response.json({ messageId: "m1", chatId: "chat-1", accountId: "alice", emoji: "👍", added: false });
  setStoreState({ chatMessages: [seedMessage([{ emoji: "👍", count: 1, reacted: true }])] });
  await reactToChatMessage("m1", "👍");
  const s = getStoreSnapshot();
  expect(s.chatMessages[0]?.reactions).toEqual([]);
});

it("uses the reloaded thread when the reload succeeds after a reaction (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
  messagesGetResult = () =>
    Response.json({
      messages: [
        {
          id: "m1",
          senderId: "bob",
          senderKind: "user",
          senderHandle: "bob",
          senderDisplayName: "Bob",
          content: "hello",
          createdAt: 2,
          reactions: [{ emoji: "👍", count: 3, reactedByViewer: true }],
        },
      ],
    });
  await reactToChatMessage("m1", "👍");
  const s = getStoreSnapshot();
  expect(s.chatMessages[0]?.reactions).toEqual([{ emoji: "👍", count: 3, reacted: true }]);
});

it("does not show the previous account's reaction after an account switch during the reaction (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
  reactionPostResult = () => {
    switchViewerToBob();
    return Response.json({ messageId: "m1", chatId: "chat-1", accountId: "alice", emoji: "👍", added: true });
  };
  await reactAndExpectBobThreadUnchanged();
});

it("does not apply the previous account's reloaded thread after a switch during the reload (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
  let readPosts = 0;
  stubFetchByUrl((url, init) => {
    switch (`${init?.method ?? "GET"} ${url.pathname}`) {
      case "POST /api/chats/chat-1/messages/m1/reactions":
        return Promise.resolve(reactionPostResult());
      case "GET /api/chats/chat-1/messages":
        switchViewerToBob();
        return Promise.resolve(
          Response.json({
            messages: [
              {
                id: "m1",
                senderId: "alice",
                senderKind: "user",
                senderHandle: "alice",
                senderDisplayName: "Alice",
                content: "hello",
                createdAt: 2,
                reactions: [{ emoji: "👍", count: 3, reactedByViewer: true }],
              },
            ],
          }),
        );
      case "POST /api/chats/chat-1/read":
        readPosts += 1;
        return Promise.resolve(Response.json({ unreadCount: 0 }));
      default:
        return Promise.resolve(Response.json({}, { status: 404 }));
    }
  }, "http://localhost");
  const s = await reactAndExpectBobThreadUnchanged();
  expect(s.chatMessages[0]?.isOwn).toBe(false);
  expect(readPosts).toBe(0);
});

it("keeps the thread unchanged and reports the failure when the reaction itself is refused (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
  reactionPostResult = () => Response.json({ message: "Reaction refused" }, { status: 403 });
  await reactToChatMessage("m1", "👍");
  const s = getStoreSnapshot();
  expect(s.chatMessages[0]?.reactions).toEqual([]);
  expect(s.errorMessage).toBe("Reaction refused");
});

it("does not report the previous account's refused reaction after an account switch during the reaction (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
  reactionPostResult = () => {
    switchViewerToBob();
    return Response.json({ message: "Reaction refused" }, { status: 403 });
  };
  const s = await reactAndExpectBobThreadUnchanged();
  expect(s.errorMessage).toBeNull();
  expect(s.toasts).toEqual([]);
});
