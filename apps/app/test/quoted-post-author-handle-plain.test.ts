import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a quoted post author handle sent as handle", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", handle: "ada" } });
  expect(data?.card.quotePost?.authorHandle).toBe("ada");
});
