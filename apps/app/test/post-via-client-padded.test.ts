import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a padded post via-client name as the name it names", () => {
  expect(decodePost({ id: "p1", viaClientName: " Claude " })?.card.viaClientName).toBe("Claude");
});
