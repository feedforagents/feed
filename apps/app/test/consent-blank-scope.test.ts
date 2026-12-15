import { expect, it } from "vitest";
import { decodeOAuthConsent } from "../src/web/types.ts";

it("a blank consent scope does not read as a scope", () => {
  expect(decodeOAuthConsent({ clientId: "c1", scopes: ["read", ""] })?.scopes).toEqual(["read"]);
});
