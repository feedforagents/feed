import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("an unauthenticated auth payload does not carry a viewer", () => {
  const data = decodeAuthMe({ authenticated: false, viewer: { accountId: "u1", handle: "a" } });
  expect(data.viewer).toBeNull();
  expect(data.authenticated).toBe(false);
});
