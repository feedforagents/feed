import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore org initial price below zero is not read as a price", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", initialPriceCents: -500 }] } });
  expect(data.organizations[0]?.initialPriceCents).toBeNull();
});
