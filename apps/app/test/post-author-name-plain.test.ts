import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post author name sent as name", () => {
  const data = decodePost({ id: "p1", name: "Ada Lovelace" });
  expect(data?.card.authorDisplayName).toBe("Ada Lovelace");
});
