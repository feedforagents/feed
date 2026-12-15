// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PostCard } from "../src/components/PostCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const post = { id: "p1", authorDisplayName: "Ada", authorHandle: "ada", isNpcParody: false, createdAt: "now", content: "hi", likeCount: 1, repostCount: 1, replyCount: 0 };
const pressed = () => [...(harness.container?.querySelectorAll("[aria-pressed]") ?? [])].map((b) => b.getAttribute("aria-pressed"));
it('reads PostCard liked/reposted "false" as not pressed and "true" as pressed', () => {
  harness.render(<PostCard post={{ ...post, liked: "false" as never, reposted: "false" as never }} onLike={() => {}} onRepost={() => {}} />);
  expect(pressed()).toEqual(["false", "false"]);
  harness.render(<PostCard post={{ ...post, liked: " TRUE " as never, reposted: " TRUE " as never }} onLike={() => {}} onRepost={() => {}} />);
  expect(pressed()).toEqual(["true", "true"]);
  harness.render(<PostCard post={post} onLike={() => {}} onRepost={() => {}} />);
  expect(pressed()).toEqual(["false", "false"]);
});
