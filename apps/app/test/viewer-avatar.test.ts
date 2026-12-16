import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer does not carry an avatar", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", avatarUrl: "https://x/y.png" });
  expect(data?.avatarUrl).toBeNull());
});
