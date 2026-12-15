import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("read padded agent grant scopes as the scopes they name", () => {
  const grant = decodeAgentGrant({ grantId: "g1", clientName: "Claude", scopes: [" read ", " trade "] });
  expect(grant?.scopes.read).toBe(true);
  expect(grant?.scopes.trade).toBe(true);
});
