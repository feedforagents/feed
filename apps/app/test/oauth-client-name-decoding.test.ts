// spec/auth/oauth.md, "Story: Authorize one MCP client over OAuth 2.1 or Device Flow and rotate tokens safely"
import { expect, it } from "vitest";
import { decodeDeviceLookup, decodeOAuthConsent } from "../src/web/types.ts";

it("reads OAuth consent and device client names with trailing punctuation as the bare names", () => {
  for (const suffix of ["!", "."]) {
    expect(decodeOAuthConsent({ clientId: "client-1", clientName: `Claude${suffix}`, priorGrantClientName: `Cursor${suffix}` })?.clientName).toBe("Claude");
    expect(decodeOAuthConsent({ clientId: "client-1", clientName: `Claude${suffix}`, priorGrantClientName: `Cursor${suffix}` })?.priorGrantClientName).toBe("Cursor");
    expect(decodeDeviceLookup({ userCode: "ABCD-EFGH", clientName: `Claude${suffix}` })?.clientName).toBe("Claude");
  }
  expect(decodeOAuthConsent({ clientId: "client-1", clientName: " café! " })?.clientName).toBe("café");
  expect(decodeDeviceLookup({ userCode: "ABCD-EFGH", clientName: "cafe\u0301!" })?.clientName).toBe("cafe\u0301");
  expect(decodeOAuthConsent({ clientId: "client-1", clientName: "Claude (beta)", priorGrantClientName: "Cursor (beta)" })?.clientName).toBe("Claude (beta)");
  expect(decodeOAuthConsent({ clientId: "client-1", clientName: "Claude (beta)", priorGrantClientName: "Cursor (beta)" })?.priorGrantClientName).toBe("Cursor (beta)");
  expect(decodeDeviceLookup({ userCode: "ABCD-EFGH", clientName: "Claude (beta)" })?.clientName).toBe("Claude (beta)");
  expect(decodeOAuthConsent({ clientId: "client-1", clientName: "Claude2" })?.clientName).toBe("Claude2");
  expect(decodeOAuthConsent({ clientId: "client-1", clientName: "!!!", priorGrantClientName: "!!!" })?.clientName).toBe("client-1");
  expect(decodeOAuthConsent({ clientId: "client-1", clientName: "!!!", priorGrantClientName: "!!!" })?.priorGrantClientName).toBeNull();
  expect(decodeDeviceLookup({ userCode: "ABCD-EFGH", clientName: "!!!" })?.clientName).toBe("AI Agent");
});
