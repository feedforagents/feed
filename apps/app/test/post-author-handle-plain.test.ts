import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post author handle sent as handle", () => {
  const data = decodePost({ id: "p1", handle: "ada" });
  expect(data?.card.authorHandle).toBe("ada");
});
