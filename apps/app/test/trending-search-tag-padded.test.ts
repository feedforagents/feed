import { expect, it } from "vitest";
import { decodeExplore, decodeTrendingList } from "../src/web/types.ts";

it("read a padded trending and search tag as the tag it names", () => {
  const trending = decodeTrendingList([{ tag: " btc ", kind: "ticker" }]);
  expect(trending[0]?.title).toBe("btc");
  expect(trending[0]?.id).toBe("ticker:btc:0");
  const explore = decodeExplore({ search: { tags: [{ tag: " $BTC ", kind: "ticker" }] } });
  expect(explore.tags[0]?.tag).toBe("BTC");
  expect(explore.tags[0]?.kind).toBe("ticker");
});
