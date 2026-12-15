import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("read a numeric-string explore org initial price as the number it names", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", name: "Org", initialPriceCents: "12500" }] } });
  expect(data.organizations[0]?.initialPriceCents).toBe(12500);
});
