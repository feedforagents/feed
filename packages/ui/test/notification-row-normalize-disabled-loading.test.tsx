// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { NotificationRow } from "../src/components/NotificationRow.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const notification = { id: "n1", kind: "SocialLike" as const, title: "Liked your post", timestamp: "1h", read: true };
const btn = () => harness.container?.querySelector("button") as HTMLButtonElement | null;
it('reads NotificationRow disabled/loading "false" as openable and "true" as blocked', () => {
  harness.render(<NotificationRow notification={notification} onOpen={() => {}} disabled={"false" as never} loading={"false" as never} />);
  expect(btn()?.disabled).toBe(false);
  harness.render(<NotificationRow notification={notification} onOpen={() => {}} disabled={" TRUE " as never} />);
  expect(btn()?.disabled).toBe(true);
  harness.render(<NotificationRow notification={notification} onOpen={() => {}} loading={" TRUE " as never} />);
  expect(btn()?.disabled).toBe(true);
  harness.render(<NotificationRow notification={notification} onOpen={() => {}} />);
  expect(btn()?.disabled).toBe(false);
});
