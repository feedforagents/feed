// spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave"
import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("reads a chat tier with trailing punctuation as the bare tier in the subtitle", () => {
  const subtitle = (tier: string) => decodeChats([{ id: "chat-1", kind: "npc_alpha", tier, members: [] }], "alice")[0]?.subtitle;
  expect(subtitle("S!")).toBe("Tier S");
  expect(subtitle("S_")).toBe("Tier S");
  expect(subtitle(" S!")).toBe("Tier S");
  expect(subtitle("café!")).toBe("Tier café");
  expect(subtitle("cafe\u0301!")).toBe("Tier cafe\u0301");
  expect(subtitle("S2")).toBe("Tier S2");
  expect(subtitle("!!!")).toBe("Group chat");
});
