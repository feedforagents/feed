// spec/app/navigation.md, "Story: Switch between Game mode and Social mode"
import { expect, it } from "vitest";
import { decodeAdminUsers, decodeViewer } from "../src/web/types.ts";

it("reads viewer and admin user ui modes with trailing punctuation as the bare modes", () => {
  expect(decodeViewer({ accountId: "alice", handle: "alice", uiMode: "social!" })?.uiMode).toBe("social");
  expect(decodeViewer({ accountId: "alice", handle: "alice", uiMode: "SocialMode!" })?.uiMode).toBe("social");
  expect(decodeViewer({ accountId: "alice", handle: "alice", uiMode: "social2" })?.uiMode).toBe("game");
  expect(decodeAdminUsers([{ accountId: "bob", handle: "bob", uiMode: "social!" }])[0]?.uiMode).toBe("social");
  expect(decodeAdminUsers([{ accountId: "bob", handle: "bob", uiMode: "Social!" }])[0]?.uiMode).toBe("social");
  expect(decodeAdminUsers([{ accountId: "bob", handle: "bob", uiMode: "SocialMode!" }])[0]?.uiMode).toBe("social");
  expect(decodeAdminUsers([{ accountId: "bob", handle: "bob", uiMode: "social2" }])[0]?.uiMode).toBe("game");
});

it("reads viewer and admin user ui modes with trailing punctuation as the bare modes (trailing underscore)", () => {
  expect(decodeViewer({ accountId: "alice", handle: "alice", uiMode: "social_" })?.uiMode).toBe("social");
  expect(decodeViewer({ accountId: "alice", handle: "alice", uiMode: "SocialMode_" })?.uiMode).toBe("social");
  expect(decodeViewer({ accountId: "alice", handle: "alice", uiMode: "social2" })?.uiMode).toBe("game");
  expect(decodeAdminUsers([{ accountId: "bob", handle: "bob", uiMode: "social_" }])[0]?.uiMode).toBe("social");
  expect(decodeAdminUsers([{ accountId: "bob", handle: "bob", uiMode: "Social_" }])[0]?.uiMode).toBe("social");
  expect(decodeAdminUsers([{ accountId: "bob", handle: "bob", uiMode: "SocialMode_" }])[0]?.uiMode).toBe("social");
  expect(decodeAdminUsers([{ accountId: "bob", handle: "bob", uiMode: "social2" }])[0]?.uiMode).toBe("game");
});
