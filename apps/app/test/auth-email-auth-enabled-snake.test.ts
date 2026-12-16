import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("reads an email auth flag sent as email_auth_enabled", () => {
  const data = decodeAuthMe({ email_auth_enabled: false });
  expect(data.emailAuthEnabled).toBe(false);
});
