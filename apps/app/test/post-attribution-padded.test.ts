import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a padded post via-client, reply-to and reposter as the values they name", () => {
  const post = decodePost({ id: "p1", authorHandle: "ada", viaClientName: " Feed App ", replyToHandle: " bob ", repostedByHandle: " cy ", repostedByName: " Cy " });
  expect(post?.card.viaClientName).toBe("Feed App");
  expect(post?.card.replyToHandle).toBe("bob");
  expect(post?.card.repostedBy?.name).toBe("Cy");
  expect(post?.card.repostedBy?.handle).toBe("cy");
});
