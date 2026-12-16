import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("reads a dev email link flag sent as dev_email_link_enabled", () => {
  const data = decodeAuthMe({ dev_email_link_enabled: true });
  expect(data.devEmailLinkEnabled).toBe(true);
});
