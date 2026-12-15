import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("read a padded article timestamp as the time it names", () => {
  expect(decodeArticle({ id: "a1", timestamp: " 2h ago " })?.timestamp).toBe("2h ago");
});
