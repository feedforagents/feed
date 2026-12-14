// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Checkbox } from "../src/components/Checkbox.tsx";
import { Input } from "../src/components/Input.tsx";
import { Select, SelectTrigger } from "../src/components/Select.tsx";
import { Textarea } from "../src/components/Textarea.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("invalid wins over a caller aria-invalid=false on every field", () => {
  harness.render(
    <div>
      <Input invalid aria-invalid={false} aria-label="a" />
      <Textarea invalid aria-invalid="false" aria-label="b" />
      <Checkbox invalid aria-invalid={false} aria-label="c" />
      <Select>
        <SelectTrigger invalid aria-invalid={false} aria-label="d" />
      </Select>
    </div>,
  );
  const fields = harness.container?.querySelectorAll("[aria-invalid]");
  expect(fields?.length).toBe(4);
  fields?.forEach((field) => expect(field.getAttribute("aria-invalid")).toBe("true"));
});

it("a caller aria-invalid still applies when invalid is not set", () => {
  harness.render(<Input aria-invalid="grammar" aria-label="a" />);
  expect(harness.container?.querySelector("input")?.getAttribute("aria-invalid")).toBe("grammar");
  harness.render(<Input aria-label="a" />);
  expect(harness.container?.querySelector("input")?.hasAttribute("aria-invalid")).toBe(false);
});
