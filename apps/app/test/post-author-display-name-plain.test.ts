import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post author name sent as display_name", () => {
  const data = decodePost({ id: "p1", display_name: "Ada" });
  expect(data?.card.authorDisplayName).toBe("Ada");
});
