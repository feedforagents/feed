import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("a non-finite Explore initial price is not read as a price", () => {
  const explore = decodeExplore({
    search: {
      organizations: [
        { id: "o1", initialPriceCents: Number.NaN },
        { id: "o2", initialPriceCents: Number.POSITIVE_INFINITY },
        { id: "o3", initialPriceCents: 250 },
      ],
    },
  });
  expect(explore.organizations.map((o) => o.initialPriceCents)).toEqual([null, null, 250]);
});
