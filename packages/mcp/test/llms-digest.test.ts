import { expect, it } from "vitest"
import { renderLlmsTxt } from "../src/skill-content.ts"

it("an llms.txt with no digest to name does not name an empty one", () => {
  const bare = renderLlmsTxt("https://feed.fun")
  expect(renderLlmsTxt("https://feed.fun", "")).toBe(bare)
  expect(renderLlmsTxt("https://feed.fun", "   ")).toBe(bare)
  expect(renderLlmsTxt("https://feed.fun", " abc123 ")).toContain("SHA-256: abc123.")
})
