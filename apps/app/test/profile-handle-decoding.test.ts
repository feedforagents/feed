// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile handle and name with trailing punctuation as the bare values", () => {
  const summary = (handle: string, displayName: string) =>
    decodeProfileBundle({ profile: { id: "user-1", handle, displayName } }, null)?.summary;
  for (const suffix of ["!", "."]) {
    expect(summary(`bob${suffix}`, `Bob Trader${suffix}`)?.handle).toBe("bob");
    expect(summary(`bob${suffix}`, `Bob Trader${suffix}`)?.displayName).toBe("Bob Trader");
  }
  expect(summary("@bob", "Bob (CEO)")?.handle).toBe("bob");
  expect(summary("@bob", "Bob (CEO)")?.displayName).toBe("Bob (CEO)");
  expect(summary(" bob! ", " café! ")?.displayName).toBe("café");
  expect(summary("bob_", "cafe\u0301!")?.handle).toBe("bob_");
  expect(summary("bob2", "Bob2")?.displayName).toBe("Bob2");
  expect(summary("bob", "!!!")?.displayName).toBe("bob");
  expect(decodeProfileBundle({ profile: { id: "user-1", handle: "!!!" } }, null)).toBeNull();
});
