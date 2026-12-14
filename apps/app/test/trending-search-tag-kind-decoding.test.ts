// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { expect, it } from "vitest";
import { decodeExplore, decodeTrendingList } from "../src/web/types.ts";

it("reads trending and search tag kind with trailing punctuation as the bare value", () => {
  for (const prefix of ["", " "]) {
    expect(decodeTrendingList([{ tag: "FEED", kind: `${prefix}ticker!` }])[0]?.financial).toBe(true);
    expect(decodeTrendingList([{ tag: "FEED", kind: "ticker2" }])[0]?.financial).toBe(false);
    const explore = decodeExplore({ search: { tags: [{ tag: "FEED", kind: `${prefix}ticker!` }] } });
    expect(explore.tags[0]?.kind).toBe("ticker");
    const fallback = decodeExplore({ search: { tags: [{ tag: "FEED", kind: "ticker2" }] } });
    expect(fallback.tags[0]?.kind).toBe("hashtag");
  }
});
