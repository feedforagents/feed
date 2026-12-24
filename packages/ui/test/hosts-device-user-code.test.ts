import { expect, test } from "vitest";
import { canonicalDeviceUserCode } from "../src/lib/hosts.ts";

const cases: [string, string][] = [
  ["ABCDEFGH", "ABCD-EFGH"],
  ["abcdefgh", "ABCD-EFGH"],
  ["abcd efgh", "ABCD-EFGH"],
  ["  abcd-efgh  ", "ABCD-EFGH"],
  ["ab-cd-ef-gh", "ABCD-EFGH"],
  ["ABCD-1234", "ABCD1234"],
  ["---", ""],
  ["ABCDEFG", "ABCDEFG"],
];

test("separator variants of an issued device code canonicalize to XXXX-XXXX, malformed codes pass through compacted (spec/auth/oauth.md, \"Story: Authorize headless agents through RFC 8628 device flow at /link\")", () => {
  for (const [input, canonical] of cases) expect(canonicalDeviceUserCode(input), input).toBe(canonical);
});
