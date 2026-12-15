import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("read a padded perp preview action as the action it names", () => {
  expect(decodePerpPreview({ ticker: "BTC", action: " close " })?.action).toBe("close");
});
