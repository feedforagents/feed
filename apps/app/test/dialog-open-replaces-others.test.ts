// spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts"
import { expect, it } from "vitest";
import {
  getStoreSnapshot,
  openDeletePostDialog,
  openMuteDialog,
  setStoreState,
} from "../src/web/store-core.ts";
import { decodeViewer } from "../src/web/types.ts";

function openEveryDialog() {
  setStoreState({
    viewer: decodeViewer({ accountId: "acc-1", handle: "viewer" }),
    joinSheetOpen: true,
    composeSession: { quotePost: null },
    reportTarget: { kind: "post", id: "post-1", label: "post" },
    blockTarget: { handle: "blocked", currentlyActive: false },
    muteTarget: { handle: "muted", currentlyActive: false },
    deletePostTargetId: "post-2",
  });
}

function expectOthersClosed() {
  const s = getStoreSnapshot();
  expect(s.joinSheetOpen).toBe(false);
  expect(s.composeSession).toBeNull();
  expect(s.reportTarget).toBeNull();
  expect(s.blockTarget).toBeNull();
}

it("opening the mute dialog closes the dialogs already open", () => {
  openEveryDialog();
  openMuteDialog("bob", false);
  expectOthersClosed();
  expect(getStoreSnapshot().deletePostTargetId).toBeNull();
  expect(getStoreSnapshot().muteTarget).toEqual({ handle: "bob", currentlyActive: false });
});

it("opening the delete-post dialog closes the dialogs already open", () => {
  openEveryDialog();
  openDeletePostDialog("post-9");
  expectOthersClosed();
  expect(getStoreSnapshot().muteTarget).toBeNull();
  expect(getStoreSnapshot().deletePostTargetId).toBe("post-9");
});
