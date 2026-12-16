import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore organization does not carry a ticker", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", ticker: "ORG" }] } });
  expect(data.organizations[0]?.ticker).toBeNull();
});
