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
    ["US", "415 555 0100", "+14155550100"],
    ["US", "(415) 555-0100", "+14155550100"],
    ["CA", "416 555 0100", "+14165550100"],
    ["UK", "07700900123", "+447700900123"],
    ["FR", "06 12 34 56 78", "+33612345678"],
    ["DE", "0151 23456789", "+4915123456789"],
    ["AU", "0412345678", "+61412345678"],
    ["IT", "3331234567", "+393331234567"],
    ["DK", "20123456", "+4520123456"],
    ["NO", "90123456", "+4790123456"],
  ])("keeps a national %s number as E.164: %s", (country, input, expected) => {
    expect(formatPhoneToE164(country, input)).toBe(expected);
  });

  it.each([
    ["US", "+1 415 555 0100", "+14155550100"],
    ["UK", "+447700900123", "+447700900123"],
    ["US", "0014155550100", "+14155550100"],
  ])("keeps an already international %s number as it is: %s", (country, input, expected) => {
    expect(formatPhoneToE164(country, input)).toBe(expected);
  });

  it.each([
    ["US", "1 415 555 0100", "+14155550100"],
    ["CA", "1 (416) 555-0100", "+14165550100"],
    ["UK", "44 7700 900123", "+447700900123"],
    ["IE", "353 87 123 4567", "+353871234567"],
    ["AU", "61 412 345 678", "+61412345678"],
    ["NZ", "64 21 123 4567", "+64211234567"],
    ["FR", "33 6 12 34 56 78", "+33612345678"],
    ["DE", "49 151 23456789", "+4915123456789"],
    ["NL", "31 6 12345678", "+31612345678"],
    ["ES", "34 612 345 678", "+34612345678"],
    ["IT", "39 393 123 4567", "+393931234567"],
    ["SE", "46 70 123 45 67", "+46701234567"],
    ["DK", "45 20 12 34 56", "+4520123456"],
    ["NO", "47 901 23 456", "+4790123456"],
    ["FI", "358 40 123 4567", "+358401234567"],
    ["UK", "44 (0)7700 900123", "+447700900123"],
    ["DE", "49 (0)151 23456789", "+4915123456789"],
    ["FR", "33 (0)6 12 34 56 78", "+33612345678"],
  ])("does not duplicate the country code when a %s number carries it without '+': %s", (country, input, expected) => {
    expect(formatPhoneToE164(country, input)).toBe(expected);
  });

  it.each([
    ["IT", "39 0393 123 456", "+390393123456"],
  ])("keeps the leading zero for a %s number whose country has no trunk zero: %s", (country, input, expected) => {
    expect(formatPhoneToE164(country, input)).toBe(expected);
  });

  it.each([
    ["IT", "393 123 4567", "+393931234567"],
    ["DK", "45123456", "+4545123456"],
    ["NO", "47901234", "+4747901234"],
  ])("keeps a national %s number that happens to start with the calling code: %s", (country, input, expected) => {
    expect(formatPhoneToE164(country, input)).toBe(expected);
  });
});
