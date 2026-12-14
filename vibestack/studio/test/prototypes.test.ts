import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { resolvePrototypeAsset } from "../src/prototypes.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

function served(html: string): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-proto-"));
  roots.push(root);
  fs.mkdirSync(path.join(root, "prototype"));
  fs.writeFileSync(path.join(root, "prototype", "index.html"), html);
  return Buffer.from(resolvePrototypeAsset(root, "index.html", "http://127.0.0.1:1").body).toString("utf8");
}

describe("prototype bridge", () => {
  it("is injected before the body's close, not into a comment or script that spells one after it", () => {
    const commented = served("<html><body><h1>x</h1></body><!-- </body> --></html>");
    expect(commented.indexOf("data-vs-proto-bridge")).toBeLessThan(commented.indexOf("<!--"));
    const scripted = served('<html><body><h1>x</h1></body><script>const close = "</body>";</script></html>');
    expect(scripted.indexOf("data-vs-proto-bridge")).toBeLessThan(scripted.indexOf("const close"));
    expect(scripted).toContain('const close = "</body>";');
  });
});
