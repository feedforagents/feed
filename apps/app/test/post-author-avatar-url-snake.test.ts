import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post author avatar sent as author_avatar_url", () => {
  const data = decodePost({ id: "p-1", author_avatar_url: "https://x/a.png" });
  expect(data?.card.authorAvatarUrl).toBe("https://x/a.png");
});
