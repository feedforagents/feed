import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("sign-in does not carry accepted countries", () => {
  const data = decodeAuthMe({ acceptedCountries: ["ID", "SG"] });
  expect(data.acceptedCountries).toEqual([]));
});
