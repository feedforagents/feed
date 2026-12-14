// spec/social/posts.md, "Story: Like, repost, follow, and block enforcement"
import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post via-client name with trailing punctuation as the bare name", () => {
  const via = (viaClientName: string) => decodePost({ id: "post-1", viaClientName })?.card.viaClientName;
  expect(via("Claude!")).toBe("Claude");
  expect(via("Claude_")).toBe("Claude_");
  expect(via("Claude (beta)")).toBe("Claude (beta)");
  expect(via(" Claude!")).toBe("Claude");
  expect(via("café!")).toBe("café");
  expect(via("cafe\u0301!")).toBe("cafe\u0301");
  expect(via("Claude2")).toBe("Claude2");
  expect(via("!!!")).toBeUndefined();
});
