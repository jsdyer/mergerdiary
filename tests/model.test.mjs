import test from "node:test";
import assert from "node:assert/strict";
import * as M from "../web/model.mjs";
test("month precision, ongoing and elapsed days", () => {
  let r = [
    { start: "", end: "2015-02" },
    { start: "2031-03-01", end: "" },
    { start: "2020-02-28", end: "2020-03-01" },
  ];
  assert.deepEqual(r.map(M.duration), [null, null, 2]);
  assert.equal(M.totals(r)[2031], 1);
});
