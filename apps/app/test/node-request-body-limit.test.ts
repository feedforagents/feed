import { spawn, type ChildProcess } from "node:child_process"
import { mkdtempSync } from "node:fs"
import { createServer } from "node:net"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, test } from "vitest"

function freePort(): Promise<number> {
  return new Promise((resolve) => {
    const server = createServer()
    server.listen(0, "127.0.0.1", () => {
      const port = (server.address() as { port: number }).port
      server.close(() => resolve(port))
    })
  })
}

async function waitForServer(port: number, timeoutMs = 30_000): Promise<void> {
  const started = Date.now()
  for (;;) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/definitely-not-a-route`)
      if (res.status === 404) return
    } catch {
      // belum listen
    }
    if (Date.now() - started > timeoutMs) throw new Error("server did not start in time")
    await new Promise((r) => setTimeout(r, 200))
  }
}

let child: ChildProcess | undefined
let port = 0

beforeAll(async () => {
  port = await freePort()
  const dbDir = mkdtempSync(join(tmpdir(), "feed-body-limit-"))
  child = spawn("node", ["--import", "vibelang/register", "src/server/main.vibe"], {
    cwd: join(__dirname, ".."),
    env: {
      ...process.env,
      PORT: String(port),
      HOST: "127.0.0.1",
      DATABASE_URL: `pglite:${join(dbDir, "feed")}`,
      GAME_START: "paused",
      DEPLOYMENT_ENV: "localnet"
    },
    stdio: "pipe"
  })
  await waitForServer(port)
}, 60_000)

afterAll(() => {
  child?.kill("SIGTERM")
})

describe("node request body limit", () => {
  test("a small body passes through to routing (not 413)", async () => {
    const res = await fetch(`http://127.0.0.1:${port}/api/definitely-not-a-route`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ hello: "world" })
    })
    expect(res.status).toBe(404)
  })

  test("a body over 1 MB is rejected with 413 request_body_too_large", async () => {
    const big = "x".repeat(1_048_577)
    const res = await fetch(`http://127.0.0.1:${port}/api/definitely-not-a-route`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pad: big })
    })
    expect(res.status).toBe(413)
    const data = (await res.json()) as { code?: string }
    expect(data.code).toBe("request_body_too_large")
  })

  test("a body of exactly 1 MB is accepted (not 413)", async () => {
    const pad = "x".repeat(1_048_576 - JSON.stringify({ pad: "" }).length)
    const res = await fetch(`http://127.0.0.1:${port}/api/definitely-not-a-route`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pad })
    })
    expect(res.status).not.toBe(413)
  })
})
