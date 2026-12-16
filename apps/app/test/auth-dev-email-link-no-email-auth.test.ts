import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("a dev email link does not read as enabled when email auth is off", () => {
  const data = decodeAuthMe({ emailAuthEnabled: false, devEmailLinkEnabled: true });
  expect(data.devEmailLinkEnabled).toBe(false);
});
