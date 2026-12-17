// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { JoinSheet } from "../src/components/JoinSheet.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads JoinSheet activeTab, emailStep and phoneStep cased or padded as the door they name', () => {
  harness.render(<JoinSheet open activeTab={" PHONE " as never} phoneStep={" VERIFY " as never} />);
  expect(document.body.textContent).toContain("Verify code");
  harness.render(<JoinSheet open activeTab={"email" as never} emailStep={" SENT " as never} />);
  expect(document.body.textContent).toContain("Check your inbox");
  harness.render(<JoinSheet open activeTab={"sideways" as never} emailStep={"sideways" as never} />);
  expect(document.body.textContent).toContain("Send magic link");
});
