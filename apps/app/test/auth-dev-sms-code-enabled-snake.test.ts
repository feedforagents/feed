import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("reads a dev SMS code flag sent as dev_sms_code_enabled", () => {
  const data = decodeAuthMe({ dev_sms_code_enabled: true });
  expect(data.devSmsCodeEnabled).toBe(true);
});
