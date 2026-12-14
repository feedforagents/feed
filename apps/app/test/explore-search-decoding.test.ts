// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads explore search handles and names with trailing punctuation as the bare values", () => {
  const search = (handle: string, name: string) =>
    decodeExplore({ search: { accounts: [{ handle, displayName: name }], actors: [{ username: handle, name }] } });
  for (const suffix of ["!", "."]) {
    expect(search(`bob${suffix}`, `Bob Trader${suffix}`).accounts[0]?.handle).toBe("bob");
    expect(search(`bob${suffix}`, `Bob Trader${suffix}`).actors[0]?.username).toBe("bob");
    expect(search(`bob${suffix}`, `Bob Trader${suffix}`).accounts[0]?.displayName).toBe("Bob Trader");
  }
  expect(search("@bob", "Bob (CEO)").accounts[0]?.handle).toBe("bob");
  expect(search("@bob", "Bob (CEO)").actors[0]?.name).toBe("Bob (CEO)");
  expect(search(" bob! ", " café! ").accounts[0]?.displayName).toBe("café");
  expect(search("bob_", "cafe\u0301!").actors[0]?.username).toBe("bob_");
  expect(search("bob2", "Bob2").accounts[0]?.displayName).toBe("Bob2");
  expect(search("bob", "!!!").accounts[0]?.displayName).toBe("bob");
  expect(search("!!!", "Bob").accounts).toEqual([]);
  expect(search("!!!", "Bob").actors).toEqual([]);
});
