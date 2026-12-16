// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { expect, it } from "vitest";
import { appendAnonymousModeParam, getStoreSnapshot } from "../src/web/store-core.ts";

const socialGuest = { ...getStoreSnapshot(), viewer: null, localUiMode: "social" as const };

it("the anonymous mode goes in the query, before any fragment", () => {
  expect(appendAnonymousModeParam("/api/feed?tab=latest#top", socialGuest)).toBe(
    "/api/feed?tab=latest&mode=social#top",
  );
  expect(appendAnonymousModeParam("/api/trending#top", socialGuest)).toBe(
    "/api/trending?mode=social#top",
  );
});

it("an existing mode is replaced, not duplicated, and other params keep their spelling", () => {
  expect(appendAnonymousModeParam("/api/feed?mode=game&cursor=a%2Fb", socialGuest)).toBe(
    "/api/feed?cursor=a%2Fb&mode=social",
  );
  expect(appendAnonymousModeParam("/api/feed?", socialGuest)).toBe("/api/feed?mode=social");
});
