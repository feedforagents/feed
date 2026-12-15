import { expect, it } from "vitest";
import { decodeAgentGrant, decodeDeviceLookup } from "../src/web/types.ts";

it("read a padded device lookup and agent grant client name as the name it names", () => {
  expect(decodeDeviceLookup({ userCode: "u1", clientName: " Claude " })?.clientName).toBe("Claude");
  expect(decodeAgentGrant({ grantId: "g1", clientName: " Claude " })?.clientName).toBe("Claude");
});
