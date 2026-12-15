import { describe, expect, test } from "vitest";
import { findForbiddenSecretKey } from "../src/tool-catalog.ts";

describe("findForbiddenSecretKey", () => {
  test("catches hyphenated, prefixed, and camelCase spellings of phone/SMS secret keys", () => {
    expect(findForbiddenSecretKey({ "phone-number": "x" })).toBe("phone-number");
    expect(findForbiddenSecretKey({ userPhone: "x" })).toBe("userPhone");
    expect(findForbiddenSecretKey({ contact: { "sms-code": "123456" } })).toBe("contact.sms-code");
    expect(findForbiddenSecretKey({ mobileNumber: "x" })).toBe("mobileNumber");
    expect(findForbiddenSecretKey({ "verification-code": "123456" })).toBe("verification-code");
    expect(findForbiddenSecretKey({ contact_telephone_number: "x" })).toBe("contact_telephone_number");
  });

  test("does not flag unrelated keys that merely contain a secret word", () => {
    expect(findForbiddenSecretKey({ smartphone: "x", microphone: "y", telco: "z" })).toBeUndefined();
    expect(findForbiddenSecretKey({ phoneCase: "x", mobileApp: "y" })).toBeUndefined();
  });
});
