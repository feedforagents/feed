import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("sign-in does not read with a dev email link", () => {
  const data = decodeAuthMe({ devEmailLinkEnabled: true });
  expect(data.devEmailLinkEnabled).toBe(false));
});
