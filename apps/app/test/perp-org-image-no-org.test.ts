import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("a perp market with no organization does not carry an organization image", () => {
  const data = decodePerpMarket({ ticker: "ABC", orgImageUrl: "https://img" });
  expect(data?.orgImageUrl).toBeNull();
});
