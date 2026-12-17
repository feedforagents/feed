// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PostCard } from "../src/components/PostCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a PostCard quote deleted string false as a live quote", () => {
  harness.render(
    <PostCard
      post={{
        id: "p1",
        authorDisplayName: "A",
        authorHandle: "a",
        isNpcParody: false,
        createdAt: "now",
        content: "hi",
        likeCount: 0,
        repostCount: 0,
        replyCount: 0,
        quotePost: {
          id: "q1",
          authorDisplayName: "B",
          authorHandle: "b",
          isNpcParody: false,
          content: "quoted words",
          deleted: "false" as never,
        },
      }}
    />,
  );
  const html = harness.container?.innerHTML ?? "";
  expect(html).toContain("quoted words");
  expect(html).not.toContain("This post is unavailable.");
});
