import { expect, it } from "vitest";
import { decodeOAuthConsent } from "../src/web/types.ts";

it("read a padded OAuth consent error as the error it names", () => {
  expect(decodeOAuthConsent({ clientId: "c1", error: " denied " })?.error).toBe("denied");
});
