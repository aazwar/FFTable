import { test } from "node:test";
import assert from "node:assert/strict";
import { localPage, decodeRows, pageFromResponse } from "../src/js/fetching.js";

// Characterization tests (phase 0): pin the pure seams of fetch() exactly as
// inherited from the .NET fork merge base.

// --- localPage (local data mode) ---

test("localPage: sorts by one column ascending, slices the page", () => {
    const data = [{ n: 3 }, { n: 1 }, { n: 2 }];
    const { rows, total, count } = localPage(data, [{ col: "n", sort: "asc" }], 0, 2);
    assert.deepEqual(rows, [{ n: 1 }, { n: 2 }]);
    assert.equal(total, 3);
    assert.equal(count, 2);
});

test("localPage: descending flips the order", () => {
    const data = [{ n: 1 }, { n: 2 }, { n: 3 }];
    const { rows } = localPage(data, [{ col: "n", sort: "desc" }], 0, 2);
    assert.deepEqual(rows, [{ n: 3 }, { n: 2 }]);
});

test("localPage: ties fall through to the next sort column", () => {
    const data = [
        { a: 1, b: "x" },
        { a: 1, b: "z" },
        { a: 1, b: "y" },
        { a: 0, b: "q" },
    ];
    const { rows } = localPage(
        data,
        [
            { col: "a", sort: "asc" },
            { col: "b", sort: "desc" },
        ],
        0,
        10,
    );
    assert.deepEqual(rows, [
        { a: 0, b: "q" },
        { a: 1, b: "z" },
        { a: 1, b: "y" },
        { a: 1, b: "x" },
    ]);
});

test("localPage: never mutates the input array", () => {
    const data = [{ n: 2 }, { n: 1 }];
    localPage(data, [{ col: "n", sort: "asc" }], 0, 10);
    assert.deepEqual(data, [{ n: 2 }, { n: 1 }]);
});

test("localPage: second page keeps the remaining rows", () => {
    const data = [{ n: 1 }, { n: 2 }, { n: 3 }];
    const { rows } = localPage(data, [], 1, 2);
    assert.deepEqual(rows, [{ n: 3 }]);
});

test("localPage: count uses floor-plus-remainder like the merge base", () => {
    assert.equal(localPage([], [], 0, 10).count, 0);
    assert.equal(localPage([{ n: 1 }], [], 0, 10).count, 1);
    assert.equal(localPage([{ n: 1 }, { n: 2 }], [], 0, 10).count, 1);
    assert.equal(localPage([{ n: 1 }, { n: 2 }, { n: 3 }], [], 0, 10).count, 1);
});

test("localPage: three rows at size two fill two pages", () => {
    const data = [{ n: 1 }, { n: 2 }, { n: 3 }];
    assert.equal(localPage(data, [], 0, 2).count, 2);
});

// --- decodeRows ---

test("decodeRows: applies the decoder to the matching field", () => {
    const rows = [{ name: "ab" }];
    decodeRows(rows, [
        { name: "name", decoder: (v) => String(v).toUpperCase() },
    ]);
    assert.equal(rows[0].name, "AB");
});

test("decodeRows: decoder receives value, field name, and the row", () => {
    const rows = [{ a: 1, b: 2 }];
    const calls = [];
    decodeRows(rows, [
        { name: "a", decoder: (v, name, row) => (calls.push([v, name, row]), v) },
    ]);
    assert.deepEqual(calls, [[1, "a", rows[0]]]);
});

test("decodeRows: fields without a decoder are untouched", () => {
    const rows = [{ a: 1, b: 2 }];
    decodeRows(rows, [
        { name: "a", decoder: (v) => (v ?? 0) + 100 },
        { name: "b" },
    ]);
    assert.deepEqual(rows, [{ a: 101, b: 2 }]);
});

test("decodeRows: no decoders at all leaves rows unchanged", () => {
    const rows = [{ a: 1 }];
    decodeRows(rows, [{ name: "a" }]);
    assert.deepEqual(rows, [{ a: 1 }]);
});

// --- pageFromResponse ---

test("pageFromResponse: computes count from total and size", () => {
    assert.deepEqual(pageFromResponse({ total: 95 }, 30, 0), {
        total: 95,
        count: 4,
        pos: 0,
    });
});

test("pageFromResponse: the server's clamped position wins", () => {
    const { pos } = pageFromResponse({ total: 10, pos: 3 }, 30, 9);
    assert.equal(pos, 3);
});

test("pageFromResponse: clamp of 0 is adopted, not treated as missing", () => {
    const { pos } = pageFromResponse({ total: 10, pos: 0 }, 30, 9);
    assert.equal(pos, 0);
});

test("pageFromResponse: missing total means an empty table", () => {
    assert.deepEqual(pageFromResponse({}, 30, 2), { total: 0, count: 0, pos: 2 });
});
