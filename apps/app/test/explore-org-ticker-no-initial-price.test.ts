import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore organization with no initial price does not carry a ticker", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", name: "Org", ticker: "ABC" }] } });
  expect(data.organizations[0]?.ticker).toBeNull();
});
