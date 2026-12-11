// spec/app/onboarding.md, "Story: Sign in through the Phone SMS door, AI Agent SKILL.md door, or Reviewer link"
import { describe, expect, it, vi } from "vitest";

vi.mock("effect", () => ({ ManagedRuntime: { make: () => ({}) } }));
vi.mock("../gen/app__navigation.ts", () => ({ routeAccessible: () => true }));
vi.mock("../gen/app.ts", () => ({}));
vi.mock("../gen/app__onboarding.ts", () => ({}));
vi.mock("../src/web/machines.vibe", () => ({
  appLayer: {},
  navLayer: {},
  onboardingLayer: {},
  dispatchApp: () => {},
  dispatchNav: () => {},
  dispatchOnboarding: () => {},
}));

const { formatPhoneToE164 } = await import("../src/web/store-auth.ts");

describe("Phone SMS door sends numbers as E.164 (spec/app/onboarding.md, \"Story: Sign in through the Phone SMS door, AI Agent SKILL.md door, or Reviewer link\")", () => {
  it.each([
    ["UK", "+44 07700 900123", "+447700900123"],
    ["UK", "+44 (0)7700 900123", "+447700900123"],
    ["UK", "0044 07700 900123", "+447700900123"],
    ["IE", "+353 (0)87 123 4567", "+353871234567"],
    ["AU", "+61 0412 345 678", "+61412345678"],
    ["NZ", "0064 (0)21 123 4567", "+64211234567"],
    ["DE", "+49 (0)151 23456789", "+4915123456789"],
    ["FI", "+358 (0)40 123 4567", "+358401234567"],
  ])("drops the trunk zero a %s number carries after its calling code: %s", (country, input, expected) => {
    expect(formatPhoneToE164(country, input)).toBe(expected);
  });

  it.each([
    // Italy dials the leading zero internationally too, so it stays.
    ["IT", "+39 06 12345678", "+390612345678"],
    ["US", "+1 415 555 0100", "+14155550100"],
    ["UK", "+447700900123", "+447700900123"],
    ["UK", "07700900123", "+447700900123"],
  ])("keeps a %s number without an international trunk zero as it is: %s", (country, input, expected) => {
    expect(formatPhoneToE164(country, input)).toBe(expected);
  });
});
