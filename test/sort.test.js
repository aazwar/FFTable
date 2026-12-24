import { test } from "node:test";
import assert from "node:assert/strict";
import { toggleSort, sortIndex, ariaSortValue } from "../src/js/sort.js";

// Characterization tests (phase 0): pin sort-state behavior exactly as
// inherited from the .NET fork merge base (toggleSortColumn / sidx).

test("multiple: first click on a column pushes asc", () => {
    assert.deepEqual(toggleSort([], "date", "multiple"), [
        { col: "date", sort: "asc" },
    ]);
});

test("multiple: second click flips asc to desc", () => {
    const sort = [{ col: "date", sort: "asc" }];
    assert.deepEqual(toggleSort(sort, "date", "multiple"), [
        { col: "date", sort: "desc" },
    ]);
});

test("multiple: third click removes the column", () => {
    const sort = [{ col: "date", sort: "desc" }];
    assert.deepEqual(toggleSort(sort, "date", "multiple"), []);
});

test("multiple: second column is appended, order preserved", () => {
    const sort = [{ col: "date", sort: "asc" }];
    assert.deepEqual(toggleSort(sort, "name", "multiple"), [
        { col: "date", sort: "asc" },
        { col: "name", sort: "asc" },
    ]);
});

test("single: clicking another column replaces the whole state", () => {
    const sort = [{ col: "a", sort: "asc" }];
    assert.deepEqual(toggleSort(sort, "b", "single"), [
        { col: "b", sort: "asc" },
    ]);
});

test("single: same column asc to desc", () => {
    const sort = [{ col: "a", sort: "asc" }];
    assert.deepEqual(toggleSort(sort, "a", "single"), [
        { col: "a", sort: "desc" },
    ]);
});

test("single: same column desc clears the state", () => {
    const sort = [{ col: "a", sort: "desc" }];
    assert.deepEqual(toggleSort(sort, "a", "single"), []);
});

test("single: replacement leaves the old array untouched", () => {
    const sort = [{ col: "a", sort: "desc" }];
    const next = toggleSort(sort, "a", "single");
    assert.deepEqual(next, []);
    assert.deepEqual(sort, [{ col: "a", sort: "desc" }]);
});

test("unknown mode leaves the state untouched", () => {
    const sort = [{ col: "a", sort: "asc" }];
    assert.deepEqual(toggleSort(sort, "b", "none"), sort);
});

test("multiple: marker superscript follows the sort order", () => {
    const sort = [
        { col: "date", sort: "asc" },
        { col: "name", sort: "desc" },
    ];
    assert.equal(sortIndex(sort, "date", "multiple"), "¹");
    assert.equal(sortIndex(sort, "name", "multiple"), "²");
});

test("multiple: unsorted column shows empty marker", () => {
    const sort = [{ col: "date", sort: "asc" }];
    assert.equal(sortIndex(sort, "name", "multiple"), "");
});

test("single mode never shows a marker", () => {
    const sort = [{ col: "a", sort: "asc" }];
    assert.equal(sortIndex(sort, "a", "single"), "");
});

test("multiple: beyond the ninth column the plain number is shown", () => {
    const sort = Array.from({ length: 10 }, (_, i) => ({
        col: `c${i + 1}`,
        sort: "asc",
    }));
    assert.equal(sortIndex(sort, "c10", "multiple"), "10");
});

// --- ariaSortValue (ported from the PHP fork) ---

// init() fills the sortable map for every field (default true), so every
// column under test must appear here.
const sortable = { date: true, name: false, other: true, year: true };

test("ariaSort: sorted column announces its direction", () => {
    const sort = [
        { col: "date", sort: "asc" },
        { col: "other", sort: "desc" },
    ];
    assert.equal(ariaSortValue(sort, "date", "multiple", sortable), "ascending");
    assert.equal(ariaSortValue(sort, "other", "multiple", sortable), "descending");
});

test("ariaSort: sortable column without active sort reports none", () => {
    const sort = [{ col: "date", sort: "asc" }];
    assert.equal(ariaSortValue(sort, "year", "multiple", sortable), "none");
});

test("ariaSort: unsortable column is undefined", () => {
    const sort = [{ col: "name", sort: "asc" }];
    assert.equal(ariaSortValue(sort, "name", "multiple", sortable), undefined);
});

test("ariaSort: missing or none sorting mode is undefined", () => {
    const sort = [{ col: "date", sort: "asc" }];
    assert.equal(ariaSortValue(sort, "date", "", sortable), undefined);
    assert.equal(ariaSortValue(sort, "date", "none", sortable), undefined);
    assert.equal(ariaSortValue(sort, "date", undefined, sortable), undefined);
});
