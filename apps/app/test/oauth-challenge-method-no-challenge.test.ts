import { expect, it } from "vitest";
import { decodeOAuthConsent } from "../src/web/types.ts";

it("an oauth consent with no code challenge does not carry a challenge method", () => {
  const data = decodeOAuthConsent({ clientId: "c1", codeChallengeMethod: "S256" });
  expect(data?.codeChallengeMethod).toBe("");
});
