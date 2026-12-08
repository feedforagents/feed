import { describe, expect, it } from "vitest";
import { formatPhoneToE164 } from "../src/web/store-auth.ts";

describe("formatPhoneToE164", () => {
  it("does not silently drop a misplaced plus sign", () => {
    expect(formatPhoneToE164("US", "212+5550101")).toBe("212+5550101");
    expect(formatPhoneToE164("US", "+1+2125550101")).toBe("+1+2125550101");
  });

  it("keeps documented forms unchanged", () => {
    expect(formatPhoneToE164("US", "(212) 555-0101")).toBe("+12125550101");
    expect(formatPhoneToE164("US", "+1 212 555 0101")).toBe("+12125550101");
    expect(formatPhoneToE164("UK", "020 7946 0958")).toBe("+442079460958");
    expect(formatPhoneToE164("US", "0044 20 7946 0958")).toBe("+442079460958");
  });
});
