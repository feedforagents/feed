import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("read agent grant scopes case-insensitively", () => {
  const fromList = decodeAgentGrant({
    grantId: "g1",
    clientName: "Claude",
    scopes: ["Read", " Social:Write ", "TRADE"],
  });
  expect(fromList?.scopes).toEqual({ read: true, socialWrite: true, messages: false, trade: true });
  const fromString = decodeAgentGrant({
    grantId: "g2",
    clientName: "Claude",
    scopes: "Read Messages",
  });
  expect(fromString?.scopes).toEqual({ read: true, socialWrite: false, messages: true, trade: false });
});
