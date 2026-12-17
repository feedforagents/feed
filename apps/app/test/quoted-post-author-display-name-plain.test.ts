import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a quoted post author name sent as display_name", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", authorHandle: "ada", display_name: "Ada Lovelace" } });
  expect(data?.card.quotePost?.authorDisplayName).toBe("Ada Lovelace");
});
