import { expect, it } from "vitest";
import { decodeChats, decodeExplore, decodeProfileBundle } from "../src/web/types.ts";

it("reads explore organizations sent as organizationItems", () => {
  const data = decodeExplore({ search: { organizationItems: [{ id: "o1" }] } });
  expect(data.organizations[0]?.id).toBe("o1");
});

it("reads explore tags sent as tagItems", () => {
  const data = decodeExplore({ search: { tagItems: ["#btc"] } });
  expect(data.tags[0]?.tag).toBe("btc");
});

it("reads chat members sent as memberItems", () => {
  const data = decodeChats([{ id: "c1", memberItems: [{ memberId: "u1", handle: "a" }] }], "me");
  expect(data[0]?.members[0]?.memberId).toBe("u1");
});

it("reads profile posts sent as profilePosts", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a" }, profilePosts: [{ id: "p9" }] }, null);
  expect(data?.posts[0]?.card.id).toBe("p9");
});

it("reads explore posts sent as explorePosts", () => {
  const data = decodeExplore({ search: { explorePosts: [{ id: "p1" }] } });
  expect(data.posts[0]?.card.id).toBe("p1");
});

it("reads explore articles sent as exploreArticles", () => {
  const data = decodeExplore({ exploreArticles: [{ id: "a1" }] });
  expect(data.articles[0]?.id).toBe("a1");
});
