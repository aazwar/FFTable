import { test } from "node:test";
import assert from "node:assert/strict";
import { pagination } from "../src/js/pager.js";

// Characterization tests (phase 0): pin the pager behavior exactly as
// inherited from the .NET fork merge base, before any refactor.
// Expectations are derived by tracing the original algorithm, so any
// transcription mistake in the extraction fails here.

test("single page renders just [1]", () => {
    assert.deepEqual(pagination(1, 1), [1]);
});

test("no pages renders empty", () => {
    assert.deepEqual(pagination(1, 0), []);
});

test("window near start still ellipsizes the far end", () => {
    // delta=1 window [0,3): only 1,2 survive besides first/last
    assert.deepEqual(pagination(1, 5), [1, 2, "...", 5]);
});

test("middle page keeps neighbors, dots on both ends", () => {
    assert.deepEqual(pagination(5, 20), [1, "...", 4, 5, 6, "...", 20]);
});

test("near the end keeps trailing pages and one leading dot", () => {
    assert.deepEqual(pagination(19, 20), [1, "...", 18, 19, 20]);
});

test("two-page gap collapses to the middle number instead of dots", () => {
    assert.deepEqual(pagination(4, 6), [1, 2, 3, 4, 5, 6]);
});

test("page 3 of 10 keeps 2-4, dots before last", () => {
    assert.deepEqual(pagination(3, 10), [1, 2, 3, 4, "...", 10]);
});
