import { describe, expect, it } from "vitest";
import { fetch as cacheFetch, type CacheEnvironment } from "../../remote-cache.ts";

const artifact = {
  size: 3,
  httpEtag: '"etag"',
  customMetadata: {
    "x-artifact-duration": "not-a-number",
    "x-artifact-tag": "bad tag!",
    "x-artifact-sha": "not-hex!",
  },
};

const env: CacheEnvironment = {
  CACHE_BUCKET: {
    get: async () => ({ ...artifact, body: new Response("abc").body! }),
    head: async () => artifact,
    put: async () => null,
  },
  CACHE_READ_TOKEN: "r".repeat(32),
  CACHE_WRITE_TOKEN: "w".repeat(32),
};

const request = (path: string, init: RequestInit = {}) => cacheFetch(new Request(`https://cache.example${path}`, {
  ...init,
  headers: { Authorization: `Bearer ${"r".repeat(32)}`, ...(init.headers ?? {}) },
}), env);

describe("remote cache stored metadata", () => {
  it("reports a stored duration no upload could have written as 0, not null, and drops a bad tag", async () => {
    const response = await request("/v8/artifacts", { method: "POST", body: JSON.stringify({ hashes: ["abc"] }) });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ abc: { size: 3, taskDurationMs: 0 } });
  });

  it("does not echo stored metadata no upload could have written into artifact headers", async () => {
    const response = await request("/v8/artifacts/abc");
    expect(response.status).toBe(200);
    expect(response.headers.get("x-artifact-duration")).toBeNull();
    expect(response.headers.get("x-artifact-tag")).toBeNull();
    expect(response.headers.get("x-artifact-sha")).toBeNull();
  });
});
