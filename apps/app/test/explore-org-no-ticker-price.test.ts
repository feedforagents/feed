import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore organization with no ticker does not carry an initial price", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", name: "Org", initialPriceCents: 500 }] } });
  expect(data.organizations[0]?.initialPriceCents).toBeNull();
});
