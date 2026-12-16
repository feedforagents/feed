import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("sign-in does not read with a dev SMS code", () => {
  const data = decodeAuthMe({ devSmsCodeEnabled: true });
  expect(data.devSmsCodeEnabled).toBe(false));
});
