import { test } from "node:test";
import assert from "node:assert/strict";
import { localPage, decodeRows, pageFromResponse, localMatch } from "../src/js/fetching.js";

// --- localMatch (local search and filter, protocol 2.1–2.2 semantics) ---

const MATCH_ROWS = [
    { id: 1, name: "User 01", amount: 100, note: null },
    { id: 2, name: "User 02", amount: 250, note: "x" },
    { id: 3, name: "Alpha", amount: 500, note: "100" },
];
const MATCH_FIELDS = [
    { name: "name" },
    { name: "amount" },
    { name: "note", queryPrefix: "u" },
];
const P = (filter, search = "", searchable = []) => ({ filter, search, searchable });
const ids = (rows) => rows.map((r) => r.id);

test("localMatch: LIKE contains, case-insensitive", () => {
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "name", op: "LIKE", value: "user" }]), MATCH_FIELDS)), [1, 2]);
});

test("localMatch: wildcards typed in a filter value are literal", () => {
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "name", op: "LIKE", value: "user_0" }]), MATCH_FIELDS)), []);
});

test("localMatch: STARTS anchors the front, ENDS the back", () => {
    const f = P([{ col: "name", op: "STARTS", value: "user" }]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, f, MATCH_FIELDS)), [1, 2]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "name", op: "ends", value: "a" }]), MATCH_FIELDS)), [3]);
});

test("localMatch: numbers compare as numbers, text case-insensitively", () => {
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: "=", value: "250" }]), MATCH_FIELDS)), [2]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "name", op: "=", value: "alpha" }]), MATCH_FIELDS)), [3]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: "<>", value: "100" }]), MATCH_FIELDS)), [2, 3]);
});

test("localMatch: two-value forms match the protocol (inside vs outside)", () => {
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: ">", value: "150", value2: "450" }]), MATCH_FIELDS)), [2]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: "<", value: "150", value2: "450" }]), MATCH_FIELDS)), [1, 3]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: ">=", value: "150", value2: "450" }]), MATCH_FIELDS)), [2]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: "<=", value: "150", value2: "450" }]), MATCH_FIELDS)), [1, 3]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: "=", value: "100", value2: "250" }]), MATCH_FIELDS)), [1, 2]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: "<>", value: "100", value2: "250" }]), MATCH_FIELDS)), [3]);
});

test("localMatch: BETWEEN is inclusive, a half-filled range is inactive", () => {
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: "BETWEEN", value: "100", value2: "250" }]), MATCH_FIELDS)), [1, 2]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: "BETWEEN", value: "100" }]), MATCH_FIELDS)), [1, 2, 3]);
});

test("localMatch: IN is pipe-separated and trimmed, NOT IN negates", () => {
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: "IN", value: "100 | 500|" }]), MATCH_FIELDS)), [1, 3]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: "NOT IN", value: "100|500" }]), MATCH_FIELDS)), [2]);
});

test("localMatch: an IN list with nothing in it matches nothing, as the adapter refuses it", () => {
    const realWarn = console.warn;
    const said = [];
    console.warn = (msg) => said.push(String(msg));
    try {
        assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: "IN", value: " | " }]), MATCH_FIELDS)), []);
        assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: "IN", value: "" }]), MATCH_FIELDS)), [1, 2, 3]); // an empty value is an inactive entry, as before
        assert.equal(said.length, 1);
    } finally {
        console.warn = realWarn;
    }
});

test("localMatch: null tests, switched on by a non-empty value", () => {
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "note", op: "IS NULL", value: "1" }]), MATCH_FIELDS)), [1]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "note", op: "IS NOT NULL", value: "1" }]), MATCH_FIELDS)), [2, 3]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "note", op: "IS NULL", value: "" }]), MATCH_FIELDS)), [1, 2, 3]);
});

test("localMatch: an empty value leaves every row (inactive entry)", () => {
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([{ col: "name", op: "LIKE", value: "" }]), MATCH_FIELDS)), [1, 2, 3]);
});

test("localMatch: an operator outside the protocol matches nothing and says so — never every row", () => {
    // the adapter rejects such a request; client-side a skipped entry would let the
    // whole table through, standing conditions included
    const realWarn = console.warn;
    const said = [];
    console.warn = (message) => said.push(message);
    try {
        const regexp = { col: "amount", op: "REGEXP", value: "1" };
        assert.deepEqual(ids(localMatch(MATCH_ROWS, P([regexp]), MATCH_FIELDS)), []);
        assert.deepEqual(ids(localMatch(MATCH_ROWS, { limit: [regexp] }, MATCH_FIELDS)), []);
        assert.equal(said.length, 2);
        assert.match(said[0], /REGEXP/);
    } finally {
        console.warn = realWarn;
    }
});

test("localMatch: the word aliases compare like their symbols, in entries and in search", () => {
    // `searchable: "gte"` sends op "gte"; an application may write "lte" in table.limit
    const filter = (op) => P([{ col: "amount", op, value: "250" }]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, filter("gte"), MATCH_FIELDS)), [2, 3]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, filter("EQ"), MATCH_FIELDS)), [2]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, filter("NEQ"), MATCH_FIELDS)), [1, 3]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, filter("lt"), MATCH_FIELDS)), [1]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, filter("LTE"), MATCH_FIELDS)), [1, 2]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, filter("GT"), MATCH_FIELDS)), [3]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([], "250", [{ col: "amount", op: "gte" }]), MATCH_FIELDS)), [2, 3]);
});

test("localMatch: a null never satisfies a comparison, a negation or a membership", () => {
    // SQL semantics, so a local grid and a wire grid show the same rows for a nullable column
    const note = (op, value) => P([{ col: "note", op, value }]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, note("NOT LIKE", "x"), MATCH_FIELDS)), [3]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, note("!=", "x"), MATCH_FIELDS)), [3]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, note("NOT IN", "x|y"), MATCH_FIELDS)), [3]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, note("<", "z"), MATCH_FIELDS)), [2, 3]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, note(">=", "1"), MATCH_FIELDS)), [2, 3]);
});

test("localMatch: search ORs the searchable columns with their own operator", () => {
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([], "100", [{ col: "amount", op: "LIKE" }]), MATCH_FIELDS)), [1]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([], "100", [{ col: "u.note", op: "=" }]), MATCH_FIELDS)), [3]);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, P([], "user 0", [{ col: "name", op: "LIKE" }, { col: "note", op: "LIKE" }]), MATCH_FIELDS)), [1, 2]);
});

test("localMatch: filter and search combine with AND", () => {
    assert.deepEqual(
        ids(localMatch(MATCH_ROWS, P([{ col: "amount", op: ">", value: "150" }], "user", [{ col: "name", op: "LIKE" }]), MATCH_FIELDS)),
        [2],
    );
});

test("localMatch: never mutates its input", () => {
    const before = JSON.stringify(MATCH_ROWS);
    localMatch(MATCH_ROWS, P([{ col: "amount", op: "LIKE", value: "5" }]), MATCH_FIELDS);
    assert.equal(JSON.stringify(MATCH_ROWS), before);
});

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
        size: 30,
    });
});

test("pageFromResponse: the adapter's clamped page size wins over the requested one", () => {
    // 1000 requested, 500 applied: 1200 rows are 3 pages, not 2 — the last 200 stay reachable
    assert.deepEqual(pageFromResponse({ total: 1200, limit: 500 }, 1000, 0), {
        total: 1200,
        count: 3,
        pos: 0,
        size: 500,
    });
    // an unusable limit leaves the request's size in place
    assert.equal(pageFromResponse({ total: 1200, limit: 0 }, 1000, 0).size, 1000);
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
    assert.deepEqual(pageFromResponse({}, 30, 2), { total: 0, count: 0, pos: 2, size: 30 });
});

// --- limit conditions (master-detail standing conditions; wire semantics: wildcards active) ---

test("localMatch: limit '=' is a standing condition (master-detail)", () => {
    const p = P([], "", []);
    p.limit = [{ col: "id", op: "=", value: 2 }];
    assert.deepEqual(ids(localMatch(MATCH_ROWS, p, MATCH_FIELDS)), [2]);
});

test("localMatch: limit combines with the filter panel", () => {
    const p = P([{ col: "amount", op: ">=", value: 200 }], "", []);
    p.limit = [{ col: "id", op: "=", value: 2 }];
    assert.deepEqual(ids(localMatch(MATCH_ROWS, p, MATCH_FIELDS)), [2]);
    p.limit = [{ col: "id", op: "=", value: 3 }];
    assert.deepEqual(ids(localMatch(MATCH_ROWS, p, MATCH_FIELDS)), [3]);
});

test("localMatch: limit wildcards are active where filter ones are literal", () => {
    const wild = P([], "", []);
    wild.limit = [{ col: "name", op: "LIKE", value: "User %" }];
    assert.deepEqual(ids(localMatch(MATCH_ROWS, wild, MATCH_FIELDS)), [1, 2]);

    const literal = P([{ col: "name", op: "LIKE", value: "User %" }], "", []);
    assert.deepEqual(ids(localMatch(MATCH_ROWS, literal, MATCH_FIELDS)), []);
});

test("localMatch: limit '_' matches exactly one character", () => {
    const p = P([], "", []);
    p.limit = [{ col: "name", op: "LIKE", value: "User 0_" }];
    assert.deepEqual(ids(localMatch(MATCH_ROWS, p, MATCH_FIELDS)), [1, 2]);
});

test("localMatch: an empty-value limit entry is inactive", () => {
    const p = P([], "", []);
    p.limit = [{ col: "id", op: "=", value: "" }];
    assert.deepEqual(ids(localMatch(MATCH_ROWS, p, MATCH_FIELDS)), [1, 2, 3]);
});

test("localMatch: an unknown limit column matches nothing (like filter/search)", () => {
    // the predicate runs on the raw column name; a missing key equals nothing.
    // server-side this entry fails loudly (protocol 2.3); client mode has no
    // error channel, so the grid just shows no rows.
    const p = P([], "", []);
    p.limit = [{ col: "ghost", op: "=", value: 9 }];
    assert.deepEqual(ids(localMatch(MATCH_ROWS, p, MATCH_FIELDS)), []);
});
