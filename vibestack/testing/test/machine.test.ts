import { expect, it } from "vitest";
import { fileReceipt, prove } from "../../machine.ts";

class Counter {
  count = 2;
  get double() {
    return this.count * 2;
  }
}

it("proving an already-proven state copies it with its prototype and getters", () => {
  const state = new Counter();
  const first = prove("counter", state, { type: "inc" });
  const second = prove("counter", state, { type: "dec" });
  expect(second).not.toBe(first);
  expect(second).toBeInstanceOf(Counter);
  expect(second.double).toBe(4);
  expect(fileReceipt("counter", "saved", first).step).toBe("inc");
  expect(fileReceipt("counter", "saved", second).step).toBe("dec");
});

it("proving an already-proven array state keeps properties hung on the array", () => {
  const state = Object.assign([1, 2], { label: "queue" });
  prove("queue", state, { type: "push" });
  const second = prove("queue", state, { type: "pop" });
  expect(second).toEqual([1, 2]);
  expect(second.label).toBe("queue");
});
