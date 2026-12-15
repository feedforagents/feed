import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("read a padded perp preview side as the side it names", () => {
  expect(decodePerpPreview({ ticker: "ABC", side: " Short " })?.side).toBe("short");
  expect(decodePerpPreview({ ticker: "ABC", side: " Long " })?.side).toBe("long");
});
