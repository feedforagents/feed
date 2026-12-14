// spec/social/posts.md, "Story: Create and delete posts with unified replies and attribution"
import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a reply-to handle with trailing punctuation as the bare handle", () => {
  const handle = (replyToHandle: string) => decodePost({ id: "post-1", replyToHandle })?.card.replyToHandle;
  for (const suffix of ["!", "."]) expect(handle(`bob${suffix}`)).toBe("bob");
  expect(handle(" bob! ")).toBe("bob");
  expect(handle("bob_")).toBe("bob_");
  expect(handle("bob2")).toBe("bob2");
  expect(handle("!!!")).toBeUndefined();
});
