import { expect, it } from "vitest";
import { decodeFeedPage } from "../src/web/types.ts";

it("read a padded feed page cursor as the bare cursor", () => {
  expect(decodeFeedPage({ items: [], nextCursor: " cur-2 " }).nextCursor).toBe("cur-2");
});
