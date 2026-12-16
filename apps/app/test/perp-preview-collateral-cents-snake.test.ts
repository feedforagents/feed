import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("reads perp preview collateral sent as collateral_cents", () => {
  const data = decodePerpPreview({ ticker: "BTC", collateral_cents: 5000 });
  expect(data?.collateralCents).toBe(5000);
});
