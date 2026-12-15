import { expect, it } from "vitest";
import { decodeTrendingList } from "../src/web/types.ts";

it("read a padded trending metric as the metric it names", () => {
  expect(decodeTrendingList([{ tag: "btc", metric: " volume " }])[0]?.metric).toBe("volume");
});
