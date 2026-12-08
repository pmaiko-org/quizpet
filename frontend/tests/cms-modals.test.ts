import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_MODAL_COUNT,
  moveModalToTop,
  parseModalKeys,
} from "../app/core/cms/utils/modal-url";

test("direct links accept only known identifier shapes and remove duplicates", () => {
  assert.deepEqual(
    parseModalKeys([
      "cms:feedback",
      "javascript:alert(1)",
      "widget:sets-list:filters",
      "cms:feedback",
      "cms:../private",
      null,
    ]),
    ["cms:feedback", "widget:sets-list:filters"],
  );
});
test("a malicious URL cannot create an unbounded stack", () => {
  assert.equal(
    parseModalKeys(
      Array.from({ length: 100 }, (_, index) => `cms:window-${index}`),
    ).length,
    MAX_MODAL_COUNT,
  );
});
test("reopening a window raises it without duplicating it or closing another window", () => {
  assert.deepEqual(
    moveModalToTop(["cms:feedback", "cms:terms"], "cms:feedback"),
    ["cms:terms", "cms:feedback"],
  );
  const full = Array.from(
    { length: MAX_MODAL_COUNT },
    (_, index) => `cms:window-${index}`,
  );
  assert.deepEqual(moveModalToTop(full, "cms:extra"), full);
});
