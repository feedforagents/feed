// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TaggedText } from "../src/components/TaggedText.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("renders nothing for non-string text instead of crashing", () => {
  harness.render(<TaggedText text={null as never} />);
  expect(harness.container?.textContent).toBe("");
});
it('reads showCashtags "false" as off and a non-function handler as absent', () => {
  harness.render(<TaggedText text="buy $ACME" showCashtags={"false" as never} onCashtagClick={"nope" as never} />);
  expect(harness.container?.querySelector("button")).toBeNull();
  expect(harness.container?.textContent).toBe("buy $ACME");
  harness.render(<TaggedText text="buy $ACME" showCashtags={" TRUE " as never} onCashtagClick={"nope" as never} />);
  expect(harness.container?.querySelector("button")).toBeNull();
  expect(harness.container?.querySelector("span span")?.textContent).toBe("$ACME");
});
it("keeps a real cashtag handler interactive", () => {
  harness.render(<TaggedText text="buy $ACME" showCashtags onCashtagClick={() => {}} />);
  expect(harness.container?.querySelector("button")?.textContent).toBe("$ACME");
});
