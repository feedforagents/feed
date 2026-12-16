import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore org initial price sent as initial_price_cents", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o-1", initial_price_cents: 250 }] } });
  expect(data.organizations[0]?.initialPriceCents).toBe(250);
});
