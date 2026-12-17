import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a quoted post parody flag sent as is_parody", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", is_parody: true } });
  expect(data?.card.quotePost?.isNpcParody).toBe(true);
});
