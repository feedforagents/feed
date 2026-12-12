import { expect, it } from "vitest"
import { ptsToWholeCents, sharesToShareUnits } from "../src/tool-catalog.ts"

it("rounds half-cent decimal inputs up instead of down on binary float error", () => {
  expect(ptsToWholeCents(1.005)).toBe(101)
  expect(sharesToShareUnits(1.005)).toBe(101)
  expect(ptsToWholeCents(1.004)).toBe(100)
  expect(ptsToWholeCents(0.005)).toBe(1)
  expect(ptsToWholeCents(0)).toBeUndefined()
})
