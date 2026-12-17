// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PostCard } from "../src/components/PostCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const post = { id: "p1", authorDisplayName: "Ada", authorHandle: "ada", isNpcParody: false, createdAt: "2026-12-17T00:00:00Z", content: "hello", likeCount: 0, repostCount: 0, replyCount: 0, marketBadge: { ticker: "BTC", label: "Bitcoin", kind: "perp" } };
it("reads PostCard mode and variant cased or padded as the values they name", () => {
  harness.render(<PostCard post={post as never} mode={" gamemode " as never} variant={" DETAIL " as never} />);
  expect(harness.container?.innerHTML).toContain("$BTC");
  expect(harness.container?.innerHTML).toContain("text-lg");
  harness.render(<PostCard post={post as never} mode={" socialmode " as never} variant={"sideways" as never} />);
  expect(harness.container?.innerHTML).not.toContain("$BTC");
});
