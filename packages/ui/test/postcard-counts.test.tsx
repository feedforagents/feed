// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PostCard, type PostCardData } from "../src/components/PostCard.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const basePost: PostCardData = {
  id: "post-1",
  authorDisplayName: "Ada",
  authorHandle: "ada",
  isNpcParody: false,
  createdAt: "1h",
  content: "hello",
  likeCount: 0,
  repostCount: 0,
  replyCount: 0,
};

it("does not render non-finite or fractional engagement counts as-is", () => {
  harness.render(
    <PostCard post={{ ...basePost, likeCount: Number.POSITIVE_INFINITY, repostCount: Number.NaN, replyCount: 2.9 }} />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).not.toContain("Infinity");
  expect(text).not.toContain("NaN");
  expect(text).not.toContain("2.9");
  expect(text).toContain("2");
});

it("still renders whole positive counts and hides zero or negative counts", () => {
  harness.render(<PostCard post={{ ...basePost, likeCount: 12, repostCount: -3, replyCount: 0 }} />);
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("12");
  expect(text).not.toContain("-3");
});

it("does not render a non-finite perp change percent", () => {
  harness.render(
    <PostCard
      post={{
        ...basePost,
        marketBadge: { ticker: "BTC", label: "Bitcoin", kind: "perp", changePct: Number.NaN },
      }}
    />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("$BTC");
  expect(text).not.toContain("NaN%");

  harness.render(
    <PostCard
      post={{
        ...basePost,
        marketBadge: { ticker: "BTC", label: "Bitcoin", kind: "perp", changePct: 1.5 },
      }}
    />,
  );
  expect(harness.container?.textContent).toContain("+1.5%");
});
