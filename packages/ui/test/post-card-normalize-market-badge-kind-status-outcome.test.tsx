// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PostCard } from "../src/components/PostCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a PostCard marketBadge kind, status and resolvedOutcome cased or padded as the values they name", () => {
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
        marketBadge: { ticker: "BTC", label: "Will it?", kind: " PREDICTION " as never, status: " RESOLVED " as never, resolvedOutcome: " YES " as never, oddsPct: 60 },
      }}
    />,
  );
  const html = harness.container?.innerHTML ?? "";
  expect(html).toContain("Prediction Market");
  expect(html).toContain("Resolved YES");
});
