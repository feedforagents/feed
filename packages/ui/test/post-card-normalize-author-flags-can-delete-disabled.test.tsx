// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PostCard } from "../src/components/PostCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const post = { id: "p1", authorDisplayName: "Ada", authorHandle: "ada", isNpcParody: false, createdAt: "now", content: "hi", likeCount: 1, repostCount: 1, replyCount: 0 };
const badge = () => harness.container?.querySelector('[aria-label="Verified character"]');
const del = () => harness.container?.querySelector('[aria-label="Delete post"]');
const like = () => [...(harness.container?.querySelectorAll("button") ?? [])].find((b) => b.textContent?.includes("Like")) as HTMLButtonElement | undefined;
it('reads PostCard author flags/canDelete/disabled "false" as off and "true" as on', () => {
  harness.render(<PostCard post={{ ...post, isNpcParody: "false", isOwn: "false", isFollowingAuthor: "false", isMutedAuthor: "false", isBlockedAuthor: "false" } as never} canDelete={"false" as never} disabled={"false" as never} onDelete={() => {}} onLike={() => {}} />);
  expect(badge()).toBeNull(); expect(del()).toBeNull(); expect(like()?.disabled).toBe(false);
  harness.render(<PostCard post={{ ...post, isNpcParody: " TRUE ", isOwn: " TRUE " } as never} canDelete={" TRUE " as never} disabled={" TRUE " as never} onDelete={() => {}} onLike={() => {}} />);
  expect(badge()).not.toBeNull(); expect(del()).not.toBeNull(); expect(like()?.disabled).toBe(true);
  harness.render(<PostCard post={post} onDelete={() => {}} onLike={() => {}} />);
  expect(badge()).toBeNull(); expect(del()).toBeNull(); expect(like()?.disabled).toBe(false);
});
