import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("read a padded perp preview ticker as the bare ticker", () => {
  const preview = decodePerpPreview({ ticker: " ACME ", side: "long" });
  expect(preview?.ticker).toBe("ACME");
});
