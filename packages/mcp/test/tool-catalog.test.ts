import { expect, it } from "vitest"
import { ptsToWholeCents, sharesToShareUnits } from "../src/tool-catalog.ts"

it("refuses an amount whose whole cents or share units are not a safe integer", () => {
  expect(ptsToWholeCents(1.25)).toBe(125)
  expect(sharesToShareUnits(1.25)).toBe(125)
  expect(ptsToWholeCents(1e308)).toBeUndefined()
  expect(sharesToShareUnits(1e308)).toBeUndefined()
  expect(ptsToWholeCents(1e20)).toBeUndefined()
  expect(sharesToShareUnits(1e20)).toBeUndefined()
})
