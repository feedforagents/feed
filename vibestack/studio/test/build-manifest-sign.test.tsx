// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { BuildDrawer } from "../src/page/Build.tsx";
import { S } from "../src/page/studio.ts";

afterEach(() => {
  S.drawer = false;
  S.snap = undefined;
  document.body.innerHTML = "";
});

it('a waiting-for-sync change sign is named by its action, not its glyph (spec/index.md, "Story: Sync with an agent")', async () => {
  S.drawer = true;
  S.snap = {
    project: { id: ".", name: "Door", root: "." },
    session: { unpublished: false, waiting: 0, job: "Idle", verdict: "Unknown", previewing: false },
    heard: true,
    specs: [],
    graphs: {},
    review: [],
    signOff: false,
    prompt: "",
    manifest: {
      published: "2026-12-15T00:00:00.000Z",
      changes: [
        { action: "added", kind: "story", spec: "index.md", key: "Story: Door", what: [], todo: [] },
        { action: "deleted", kind: "story", spec: "index.md", key: "Story: Window", what: [], todo: [] },
      ],
      regenerate: [],
      code: [],
      citations: [],
    },
    jobs: {},
    agents: [],
    app: { log: [], buildable: false },
  };

  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  await act(() => Promise.resolve(root.render(<BuildDrawer />)));

  const added = container.querySelector('[aria-label="added"]');
  expect(added).not.toBeNull();
  expect(added?.getAttribute("role")).toBe("img");
  expect(added?.textContent).toBe("+");
  const deleted = container.querySelector('[aria-label="deleted"]');
  expect(deleted).not.toBeNull();
  expect(deleted?.getAttribute("role")).toBe("img");
  expect(deleted?.textContent).toBe("-");
  await act(() => Promise.resolve(root.unmount()));
});
