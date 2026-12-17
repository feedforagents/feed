import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("reads an alpha invite actor avatar sent as avatar_url", () => {
  const data = decodeAlphaInvites([{ id: "i1", avatar_url: "https://example.com/a.png" }]);
  expect(data[0]?.actorAvatarUrl).toBe("https://example.com/a.png");
});
