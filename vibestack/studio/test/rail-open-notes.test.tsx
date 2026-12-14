// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { Rail } from "../src/page/Rail.tsx";
import { S } from "../src/page/studio.ts";

afterEach(() => {
  S.prototypes = undefined;
  document.body.innerHTML = "";
});

it('prototype open-note counts are named, not bare numbers (spec/index.md, "Story: Preview the app")', async () => {
  S.prototypes = {
    slot: 0,
    exists: true,
    filesStamp: "",
    notesStamp: "",
    files: [
      { file: "alpha.html", title: "Alpha", openNotes: 2 },
      { file: "beta.html", title: "Beta", openNotes: 1 },
    ],
    notes: [
      { id: "n1", file: "alpha.html", xy: [0, 0], note: "one" },
      { id: "n2", file: "alpha.html", xy: [0, 0], note: "two" },
      { id: "n3", file: "beta.html", xy: [0, 0], note: "three" },
    ],
  };

  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  await act(() => Promise.resolve(root.render(<Rail />)));

  for (const [label, text] of [["3 open notes", "3"], ["2 open notes", "2"], ["1 open notes", "1"]] as const) {
    const count = container.querySelector(`[aria-label="${label}"]`);
    expect(count).not.toBeNull();
    expect(count?.getAttribute("role")).toBe("img");
    expect(count?.textContent).toBe(text);
  }
  await act(() => Promise.resolve(root.unmount()));
});
