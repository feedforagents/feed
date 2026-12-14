// spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave"
import { expect, it } from "vitest";
import { decodeChatMessages, decodeChats } from "../src/web/types.ts";

it("reads chat kind, member role, and member kind with trailing punctuation as the bare values", () => {
  for (const suffix of ["!", "_"]) {
    const chats = decodeChats(
      [
        {
          id: "chat-1",
          kind: `user_group${suffix}`,
          createdBy: "alice",
          members: [
            { memberId: "alice", handle: "alice", role: `owner${suffix}`, memberKind: "user" },
            { memberId: "bob", handle: "bob", role: `admin${suffix}`, memberKind: `npc${suffix}` },
          ],
        },
        { id: "chat-2", kind: `npc_alpha${suffix}`, createdBy: "npc-1", members: [] },
      ],
      "alice",
    );
    expect(chats.map((chat) => chat.chatType)).toEqual(["UserGroup", "NpcAlpha"]);
    expect(chats[0]?.members.map((member) => member.role)).toEqual(["owner", "admin"]);
    expect(chats[0]?.members.map((member) => member.memberKind)).toEqual(["user", "npc"]);

    const messages = decodeChatMessages(
      [{ id: "msg-1", senderId: "npc-1", senderHandle: "npc", senderKind: `npc${suffix}`, content: "hi" }],
      "alice",
    );
    expect(messages[0]?.isNpc).toBe(true);
  }
});
