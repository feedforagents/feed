import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { checkAlchemy } from "../../doctor.ts";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "doctor-alchemy-"));
fs.writeFileSync(path.join(root, "alchemy.run.ts"), "export default {};\n");

describe("checkAlchemy", () => {
  it("does not read blank Cloudflare env values as auth", () => {
    expect(checkAlchemy(root, { CLOUDFLARE_API_TOKEN: "   " })?.status).toBe("warn");
    expect(checkAlchemy(root, { CLOUDFLARE_API_KEY: "key", CLOUDFLARE_EMAIL: " " })?.status).toBe("warn");
  });

  it("reads a real Cloudflare token as auth", () => {
    expect(checkAlchemy(root, { CLOUDFLARE_API_TOKEN: "token" })?.status).toBe("ok");
  });
});
