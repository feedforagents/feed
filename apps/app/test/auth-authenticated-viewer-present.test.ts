import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("auth reads as authenticated when a viewer is present", () => {
  expect(decodeAuthMe({ authenticated: false, viewer: { accountId: "a1", handle: "a" } }).authenticated).toBe(true);
});
