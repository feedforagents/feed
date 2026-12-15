import { expect, it } from "vitest";
import { decodeFeedPage } from "../src/web/types.ts";

it("a feed page with no items carries no next cursor", () => {
  expect(decodeFeedPage({ items: [], nextCursor: "c2" }).nextCursor).toBeNull();
});
