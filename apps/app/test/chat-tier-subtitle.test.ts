import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat tier does not read as its subtitle", () => {
  const data = decodeChats([{ id: "c-1", tier: "Gold", members: [{ memberId: "me", handle: "alpha", avatarUrl: "https://x/me.png" }, { memberId: "other", handle: "beta", avatarUrl: "https://x/p.png" }] }], "me");
  expect(data[0]?.subtitle).toBe("@beta"));
});
