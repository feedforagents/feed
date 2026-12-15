import { expect, it } from "vitest";
import { decodeAgentGrant } from "../src/web/types.ts";

it("read a padded agent grant id as the bare id", () => {
  expect(decodeAgentGrant({ grantId: " g1 ", clientName: "Claude", scopes: ["read"] })?.grantId).toBe("g1");
});
