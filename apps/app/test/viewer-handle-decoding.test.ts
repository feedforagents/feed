// spec/app/index.md, "Story: Browse, switch modes, and sign in through the JoinSheet"
import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("reads a viewer handle and name with trailing punctuation as the bare values", () => {
  const viewer = (handle: string, displayName: string) => decodeViewer({ accountId: "user-1", handle, displayName });
  for (const suffix of ["!", "."]) {
    expect(viewer(`bob${suffix}`, `Bob Trader${suffix}`)?.handle).toBe("bob");
    expect(viewer(`bob${suffix}`, `Bob Trader${suffix}`)?.displayName).toBe("Bob Trader");
  }
  expect(viewer("@bob", "Bob (CEO)")?.handle).toBe("bob");
  expect(viewer("@bob", "Bob (CEO)")?.displayName).toBe("Bob (CEO)");
  expect(viewer(" bob! ", " café! ")?.displayName).toBe("café");
  expect(viewer("bob_", "cafe\u0301!")?.handle).toBe("bob_");
  expect(viewer("bob2", "Bob2")?.displayName).toBe("Bob2");
  expect(viewer("bob", "!!!")?.displayName).toBe("bob");
  expect(viewer("!!!", "Bob")).toBeNull();
});
