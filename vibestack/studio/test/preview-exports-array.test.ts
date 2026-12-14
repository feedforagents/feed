import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { closePreview, ensurePreview } from "../src/preview.ts";

it("starts the preview with a vite whose exports fall back through an array", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "studio-preview-exports-"));
  try {
    fs.mkdirSync(path.join(root, "src"), { recursive: true });
    fs.writeFileSync(path.join(root, "src", "Badge.tsx"), "export function Badge() { return null; }\n");
    const vite = path.join(root, "node_modules", "vite");
    fs.mkdirSync(vite, { recursive: true });
    fs.writeFileSync(path.join(vite, "package.json"), JSON.stringify({
      name: "vite", type: "module", exports: { ".": ["./missing.js", "./index.js"] },
    }));
    fs.writeFileSync(path.join(vite, "index.js"), [
      "export async function createServer() {",
      "  return {",
      "    httpServer: { address: () => ({ port: 4321 }) },",
      "    middlewares: { use() {} },",
      "    transformIndexHtml: async (_url, html) => html,",
      "    listen: async () => {},",
      "    close: async () => {},",
      "  };",
      "}",
      "",
    ].join("\n"));
    const react = path.join(root, "node_modules", "@vitejs", "plugin-react");
    fs.mkdirSync(react, { recursive: true });
    fs.writeFileSync(path.join(react, "package.json"), JSON.stringify({ name: "@vitejs/plugin-react", type: "module", main: "index.js" }));
    fs.writeFileSync(path.join(react, "index.js"), "export default () => ({ name: \"react\" });\n");
    const info = await ensurePreview(root, {
      version: 1,
      components: [{
        id: "badge", name: "Badge", package: "fixture", title: "Badge", description: "",
        source: { file: "src/Badge.tsx", line: 1 }, props: [], stories: [], diagnostics: [],
      }],
    });
    expect(info).toEqual({ url: "http://127.0.0.1:4321/", mode: "embedded" });
  } finally {
    await closePreview(root);
    fs.rmSync(root, { recursive: true, force: true });
  }
});
