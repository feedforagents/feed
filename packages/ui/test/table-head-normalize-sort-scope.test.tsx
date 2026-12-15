// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Table, TableHead } from "../src/components/Table.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
function renderHead(sort: unknown, scope: unknown) {
  harness.render(
    <Table label="Trades">
      <thead>
        <tr>
          <TableHead sort={sort as never} scope={scope as never} onSort={() => {}}>Name</TableHead>
        </tr>
      </thead>
    </Table>,
  );
  return harness.container?.querySelector("th");
}
it("normalizes a miscased or padded TableHead sort and scope", () => {
  const th = renderHead(" ASCENDING ", " ROW ");
  expect(th?.getAttribute("aria-sort")).toBe("ascending");
  expect(th?.getAttribute("scope")).toBe("row");
});
it("falls back to none/col for unknown or missing values", () => {
  const bogus = renderHead("bogus", "bogus");
  expect(bogus?.getAttribute("aria-sort")).toBe("none");
  expect(bogus?.getAttribute("scope")).toBe("col");
  const missing = renderHead(undefined, undefined);
  expect(missing?.getAttribute("aria-sort")).toBe("none");
  expect(missing?.getAttribute("scope")).toBe("col");
});
it("keeps a valid TableHead sort", () => {
  expect(renderHead("descending", "colgroup")?.getAttribute("aria-sort")).toBe("descending");
});
