import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat does not carry a member count", () => {
  const data = decodeChats([{ id: "c-1", memberCount: 7, members: [{ memberId: "me", handle: "alpha", avatarUrl: "https://x/me.png" }, { memberId: "other", handle: "beta", avatarUrl: "https://x/p.png" }] }], "me");
  expect(data[0]?.memberCount).toBe(0));
});
