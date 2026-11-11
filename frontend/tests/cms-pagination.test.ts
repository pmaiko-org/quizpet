import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCmsPageNumber } from "../app/core/cms/utils/pagination";

test("CMS page numbers accept positive bounded integers and reject malformed query values", () => {
  assert.equal(parseCmsPageNumber(undefined), 1);
  assert.equal(parseCmsPageNumber("2"), 2);
  assert.equal(parseCmsPageNumber(3), 3);
  for (const value of [
    "",
    "0",
    "-1",
    "1.5",
    "2x",
    "01",
    "100001",
    ["2"],
    null,
    NaN,
  ])
    assert.equal(parseCmsPageNumber(value), null);
});
