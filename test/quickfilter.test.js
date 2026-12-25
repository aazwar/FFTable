import { test, after } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { quickMatch } from "../src/js/fetching.js";
import { FFTable } from "../src/js/fftable.js";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "https://fftable.test/",
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
globalThis.location = dom.window.location;
globalThis.history = dom.window.history;
// fetch() re-scrolls the container 100 ms after loading; jsdom has no scroller
// and the test DOM is torn down by then
dom.window.HTMLElement.prototype.scroll = () => {};

after(() => dom.window.close());

const ROWS = [
    { id: 1, name: "Alpha Corp", qty: 12500 },
    { id: 2, name: "Beta Ltd", qty: 900 },
    { id: 3, name: "Gamma BV", qty: 210 },
];

test("quickMatch ANDs whitespace-separated terms case-insensitively", () => {
    const cols = ["name", "qty"];
    assert.deepEqual(quickMatch(ROWS, "ALP corp", cols), [ROWS[0]]);
    assert.deepEqual(quickMatch(ROWS, "alpha 500", cols), [ROWS[0]]); // numbers stringify
    assert.deepEqual(quickMatch(ROWS, "ltd 9", cols), [ROWS[1]]);
    assert.deepEqual(quickMatch(ROWS, "alpha beta", cols), []); // both terms in one row required
});

test("quickMatch with an empty or blank term is a no-op", () => {
    assert.equal(quickMatch(ROWS, "", ["name"]), ROWS);
    assert.equal(quickMatch(ROWS, "   ", ["name"]), ROWS);
    assert.equal(quickMatch(ROWS, null, ["name"]), ROWS);
});

test("quickMatch ignores cells outside the given columns and null values", () => {
    assert.deepEqual(quickMatch(ROWS, "vip", ["name"]), []); // not a visible column here
    assert.deepEqual(quickMatch([{ a: null, b: "x" }], "x", ["a", "b"]).length, 1);
});

test("local mode: quick filter narrows the dataset and resets paging", async () => {
    const grid = FFTable({
        fields: [
            { name: "id", title: "ID" },
            { name: "name", title: "Name" },
            { name: "qty", title: "Qty" },
        ],
        form: { pk: "id" },
        table: { data: ROWS, quickFilter: true, pageSize: 2, containerId: "qf-local" },
    });
    const host = document.createElement("div");
    host.id = "qf-local";
    document.body.appendChild(host);
    grid.init();
    await grid.fetch(); // populate deterministically
    assert.equal(grid.rows.length, 2); // first page of 3
    grid.quick = "alpha";
    grid.applyQuickFilter();
    assert.deepEqual(grid.rows, [ROWS[0]]);
    assert.equal(grid.state.total, 1);
    assert.equal(grid.params.pos, 0);
});

test("server mode: quick filter re-filters the loaded page without a refetch", () => {
    const grid = FFTable({
        fields: [
            { name: "id", title: "ID" },
            { name: "name", title: "Name" },
        ],
        form: { pk: "id" },
        table: { deferLoading: true, quickFilter: true, containerId: "qf-server" },
    });
    grid.init();
    grid.rows = ROWS;
    grid._rawRows = ROWS;
    let fetches = 0;
    grid.fetch = () => {
        fetches++;
    };
    let cleared = 0;
    grid.clearSelection = () => {
        cleared++;
    };
    grid.params.pos = 40;
    grid.quick = "beta";
    grid.applyQuickFilter();
    assert.deepEqual(grid.rows, [ROWS[1]]);
    assert.equal(fetches, 0); // client-side only: no round trip
    assert.equal(grid.params.pos, 40); // paging untouched
    assert.equal(cleared, 1); // index-keyed selection is stale after the row set changes
});
