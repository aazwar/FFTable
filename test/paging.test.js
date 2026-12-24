import { test } from "node:test";
import assert from "node:assert/strict";
import { pageCount, firstDisplayed, lastDisplayed } from "../src/js/paging.js";

// Characterization tests (phase 0): pin the paging display math exactly as
// inherited from the .NET fork merge base (syncPaging / display getters).

test("pageCount: empty table has zero pages", () => {
    assert.equal(pageCount(0, 10), 0);
});

test("pageCount: exact fit fills one page", () => {
    assert.equal(pageCount(10, 10), 1);
});

test("pageCount: one row over spills to a second page", () => {
    assert.equal(pageCount(11, 10), 2);
});

test("pageCount: default size 30 with 95 rows gives 4 pages", () => {
    assert.equal(pageCount(95, 30), 4);
});

test("firstDisplayed: first page starts at row 1", () => {
    assert.equal(firstDisplayed(30, 0, 95), 1);
});

test("firstDisplayed: third page starts after two full pages", () => {
    assert.equal(firstDisplayed(30, 2, 95), 61);
});

test("firstDisplayed: empty table shows 0", () => {
    assert.equal(firstDisplayed(30, 0, 0), 0);
});

test("lastDisplayed: mid page ends at size times the page number", () => {
    assert.equal(lastDisplayed(30, 1, 4, 95), 60);
});

test("lastDisplayed: final partial page clamps to the total", () => {
    assert.equal(lastDisplayed(30, 3, 4, 95), 95);
});

test("lastDisplayed: full final page still clamps to the total", () => {
    assert.equal(lastDisplayed(30, 3, 4, 120), 120);
});

test("lastDisplayed: empty table shows 0", () => {
    assert.equal(lastDisplayed(30, 0, 0, 0), 0);
});
