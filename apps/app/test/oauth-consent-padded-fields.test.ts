import { expect, it } from "vitest";
import { decodeOAuthConsent } from "../src/web/types.ts";

it("read padded OAuth consent fields as the bare values", () => {
  const consent = decodeOAuthConsent({
    clientId: " c1 ",
    clientName: "Claude",
    redirectUri: " https://example.com/cb ",
    state: " s1 ",
    resource: " https://feed.fun/mcp ",
    codeChallenge: " ch1 ",
    codeChallengeMethod: " S256 ",
    responseType: " code ",
  });
  expect(consent?.clientId).toBe("c1");
  expect(consent?.redirectUri).toBe("https://example.com/cb");
  expect(consent?.state).toBe("s1");
  expect(consent?.resource).toBe("https://feed.fun/mcp");
  expect(consent?.codeChallenge).toBe("ch1");
  expect(consent?.codeChallengeMethod).toBe("S256");
  expect(consent?.responseType).toBe("code");
});
