import { expect, it } from "vitest"
import { rateLimitedResponse } from "../src/tool-catalog.ts"

it("a rate-limit answer without a finite retry delay says to retry in a minute", async () => {
  for (const retryAfterSeconds of [Number.NaN, Number.POSITIVE_INFINITY]) {
    const response = rateLimitedResponse({ id: 1, action: "post", retryAfterSeconds, message: "slow down" })
    expect(response.status).toBe(429)
    expect(response.headers.get("retry-after")).toBe("60")
    const body = await response.json() as { error: { data: { retryAfterSeconds: number } } }
    expect(body.error.data.retryAfterSeconds).toBe(60)
  }
  expect(rateLimitedResponse({ id: 1, action: "post", retryAfterSeconds: 0.2, message: "slow down" })
    .headers.get("retry-after")).toBe("1")
  expect(rateLimitedResponse({ id: 1, action: "post", retryAfterSeconds: 61.2, message: "slow down" })
    .headers.get("retry-after")).toBe("62")
})
