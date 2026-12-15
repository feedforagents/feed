import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("read padded accepted countries as the country codes they name", () => {
  expect(decodeAuthMe({ acceptedCountries: [" US ", "id", " "] }).acceptedCountries).toEqual(["US", "ID"]);
});
