import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read padded post content as the text it names", () => {
  expect(decodePost({ id: "p1", content: " hello " })?.card.content).toBe("hello");
});
