import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("read a numeric or yes/no boolean field as the boolean it names", () => {
  const auth = decodeAuthMe({
    authenticated: 1,
    emailAuthEnabled: "no",
    viewer: { accountId: "acct1", handle: "farhan", isAdmin: " Yes " },
  });
  expect(auth.authenticated).toBe(true);
  expect(auth.emailAuthEnabled).toBe(false);
  expect(auth.viewer?.isAdmin).toBe(true);
});
