import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a quoted post sent as quote_post", () => {
  const data = decodePost({ id: "p-1", quote_post: { id: "q-1", content: "hi", author_handle: "alpha" } });
  expect(data?.card.quotePost?.content).toBe("hi");
});
