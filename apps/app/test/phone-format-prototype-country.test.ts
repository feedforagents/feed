import { describe, expect, it } from "vitest";
import { formatPhoneToE164 } from "../src/web/store-auth.ts";

describe("formatPhoneToE164", () => {
  it("falls back to +1 for an unknown country named like an Object.prototype member", () => {
    for (const country of ["toString", "constructor", "hasOwnProperty", "valueOf", "__proto__"]) {
      expect(formatPhoneToE164(country, "5550100")).toBe("+15550100");
    }
  });

  it("keeps known and unknown countries unchanged", () => {
    expect(formatPhoneToE164("UK", "020 7946 0958")).toBe("+442079460958");
    expect(formatPhoneToE164("XX", "5550100")).toBe("+15550100");
    expect(formatPhoneToE164("US", "(212) 555-0101")).toBe("+12125550101");
  });
});
