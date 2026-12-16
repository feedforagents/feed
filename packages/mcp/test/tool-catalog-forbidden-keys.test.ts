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
    expect(findForbiddenSecretKey({ passCode: "123456" })).toBe("passCode");
    expect(findForbiddenSecretKey({ pass_code: "123456" })).toBe("pass_code");
    expect(findForbiddenSecretKey({ "pass-code": "123456" })).toBe("pass-code");
    expect(findForbiddenSecretKey({ userphone: "x" })).toBe("userphone");
    expect(findForbiddenSecretKey({ "phone.number": "x" })).toBe("phone.number");
    expect(findForbiddenSecretKey({ "contact.phone": "x" })).toBe("contact.phone");
    expect(findForbiddenSecretKey({ userphoneNumber: "x" })).toBe("userphoneNumber");
  });


  test("catches all-caps acronym, digit-suffixed, and deeply nested secret keys", () => {
    expect(findForbiddenSecretKey({ userOTP: "123456" })).toBe("userOTP");
    expect(findForbiddenSecretKey({ SMSCode: "123456" })).toBe("SMSCode");
    expect(findForbiddenSecretKey({ phone2: "x" })).toBe("phone2");
    expect(findForbiddenSecretKey({ otp2: "123456" })).toBe("otp2");
    expect(findForbiddenSecretKey({ a: [[[{ smsCode: "123456" }]]] })).toBe("a[0][0][0].smsCode");
    expect(findForbiddenSecretKey({ smartphone: "x", phoneCase: "y", mobileApp: "z" })).toBeUndefined();
  });

  test("does not flag unrelated keys that merely contain a secret word", () => {
    expect(findForbiddenSecretKey({ smartphone: "x", microphone: "y", telco: "z" })).toBeUndefined();
    expect(findForbiddenSecretKey({ phoneCase: "x", mobileApp: "y" })).toBeUndefined();
    expect(findForbiddenSecretKey({ headphone: "x", phonebook: "y", passcodeHint: "z" })).toBeUndefined();
  });
});
