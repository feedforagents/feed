import { expect, it } from "vitest";
import { contract, isContract } from "../properties.ts";

it("only an own contract marker set to true makes a value a contract", () => {
  const declared = contract({ input: undefined as never, run: (value: number) => value });
  expect(isContract(declared)).toBe(true);
  expect(isContract({ "~vibestack/testing/Contract": false })).toBe(false);
  expect(isContract(Object.create(declared))).toBe(false);
  expect(isContract(null)).toBe(false);
  expect(isContract(42)).toBe(false);
});
