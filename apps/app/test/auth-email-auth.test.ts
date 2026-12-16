import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("email auth does not read as off at sign-in", () => {
  const data = decodeAuthMe({ emailAuthEnabled: false });
  expect(data.emailAuthEnabled).toBe(true));
});
