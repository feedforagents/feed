import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post parody flag sent as is_parody", () => {
  const data = decodePost({ id: "p1", is_parody: true });
  expect(data?.card.isNpcParody).toBe(true);
});
