import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("reads accepted countries sent as accepted_countries", () => {
  const data = decodeAuthMe({ accepted_countries: ["ID", "SG"] });
  expect(data.acceptedCountries).toEqual(["ID", "SG"]);
});
