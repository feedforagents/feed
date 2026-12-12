// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PostCard, type PostCardData } from "../src/components/PostCard.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function post(isOwn: boolean): PostCardData {
  return {
    id: "post-1",
    authorDisplayName: "Viewer",
    authorHandle: "viewer",
    isNpcParody: false,
    createdAt: "2h",
    content: "A post",
    likeCount: 0,
    repostCount: 0,
    replyCount: 0,
    isOwn,
  };
}

// Follow, mute, report, and block are the other-author actions: their menu
// items are gated on !isOwn, so on the viewer's own post they leave an
// overflow menu with nothing in it unless share or delete also applies.
const otherAuthorActions = {
  onFollowAuthor: () => {},
  onMuteAuthor: () => {},
  onBlockAuthor: () => {},
  onReport: () => {},
};

it("renders no More post actions control on the viewer's own post", () => {
  harness.render(<PostCard post={post(true)} {...otherAuthorActions} />);

  expect(harness.container?.querySelectorAll('[aria-label="More post actions"]')).toHaveLength(0);
});

it("still renders the More post actions control on another author's post", () => {
  harness.render(<PostCard post={post(false)} {...otherAuthorActions} />);

  expect(harness.container?.querySelectorAll('[aria-label="More post actions"]')).toHaveLength(1);
});

it("still renders the More post actions control on the viewer's own post when share applies", () => {
  harness.render(<PostCard post={post(true)} {...otherAuthorActions} onShare={() => {}} />);

  expect(harness.container?.querySelectorAll('[aria-label="More post actions"]')).toHaveLength(1);
});
