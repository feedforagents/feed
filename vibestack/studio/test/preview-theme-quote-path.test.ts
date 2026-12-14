import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { closePreview, ensurePreview } from "../src/preview.ts";

it("names the theme sources of a project path with a quote in it", async () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), "studio-preview-theme-"));
  const root = path.join(parent, 'a"b');
  try {
    fs.mkdirSync(path.join(root, "src"), { recursive: true });
    fs.writeFileSync(path.join(root, "src", "Badge.tsx"), "export function Badge() { return null; }\n");
    const stub = (dir: string, name: string, code: string) => {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ name, type: "module", main: "index.js" }));
      fs.writeFileSync(path.join(dir, "index.js"), code);
    };
    stub(path.join(root, "node_modules", "vite"), "vite", [
      'import fs from "node:fs";',
      'import path from "node:path";',
      `const root = ${JSON.stringify(root)};`,
      "export async function createServer(config) {",
      '  const plugin = config.plugins.find((p) => p.name === "studio-embedded-preview");',
      '  fs.writeFileSync(path.join(root, "theme.css"), plugin.load(path.join(root, "__studio_preview_theme.css")));',
      "  return {",
      "    httpServer: { address: () => ({ port: 4322 }) },",
      "    middlewares: { use() {} },",
      "    transformIndexHtml: async (_url, html) => html,",
      "    listen: async () => {},",
      "    close: async () => {},",
      "  };",
      "}",
      "",
    ].join("\n"));
    stub(path.join(root, "node_modules", "@vitejs", "plugin-react"), "@vitejs/plugin-react", "export default () => ({ name: \"react\" });\n");
    stub(path.join(root, "node_modules", "@tailwindcss", "vite"), "@tailwindcss/vite", "export default () => ({ name: \"tailwind\" });\n");
    const info = await ensurePreview(root, {
      version: 1,
      components: [{
        id: "badge", name: "Badge", package: "fixture", title: "Badge", description: "",
        source: { file: "src/Badge.tsx", line: 1 }, props: [], stories: [], diagnostics: [],
      }],
    });
    expect(info.mode).toBe("embedded");
    const css = fs.readFileSync(path.join(root, "theme.css"), "utf8");
    const source = path.join(root, "src").replaceAll("\\", "/").replaceAll('"', '\\"');
    expect(css).toContain(`@source "${source}";`);
    expect(css).not.toContain('a"b/src');
  } finally {
    await closePreview(root);
    fs.rmSync(parent, { recursive: true, force: true });
  }
});
