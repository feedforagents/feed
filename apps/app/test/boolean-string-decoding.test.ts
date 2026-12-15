import { expect, it } from "vitest";
import { decodeAgentGrant, decodeAuthMe } from "../src/web/types.ts";

it("read a string boolean field as the boolean it names", () => {
  const auth = decodeAuthMe({
    authenticated: "true",
    emailAuthEnabled: "false",
    viewer: { accountId: "acct1", handle: "farhan", isAdmin: "true" },
  });
  expect(auth.authenticated).toBe(true);
  expect(auth.emailAuthEnabled).toBe(false);
  expect(auth.viewer?.isAdmin).toBe(true);
  const grant = decodeAgentGrant({
    grantId: "g1",
    clientName: "Claude",
    scopes: { read: "false", trade: " True " },
  });
  expect(grant?.scopes.read).toBe(false);
  expect(grant?.scopes.trade).toBe(true);
});
