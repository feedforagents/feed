import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a quoted post avatar sent as avatar_url", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", avatar_url: "https://example.com/a.png" } });
  expect(data?.card.quotePost?.authorAvatarUrl).toBe("https://example.com/a.png");
});
