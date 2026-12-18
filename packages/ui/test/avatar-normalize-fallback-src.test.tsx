// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Avatar } from "../src/components/Avatar.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a blank Avatar fallbackSrc reads as absent so the seeded fallback image is used", () => {
  harness.render(<Avatar name="Ada" fallbackSrc="  " seed="ada" />);
  const html = harness.container?.innerHTML ?? "";
  expect(html).toContain("/assets/user-pfps/pfp-");
  expect(html).not.toContain('src="  "');
});
