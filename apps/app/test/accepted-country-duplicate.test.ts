import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("an accepted country sent twice reads once at sign-in", () => {
  const auth = decodeAuthMe({ acceptedCountries: [" US ", "us", "", "ID", "id"] });
  expect(auth.acceptedCountries).toEqual(["US", "ID"]);
});
