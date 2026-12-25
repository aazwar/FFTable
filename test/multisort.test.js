import { test, after } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { FFTable } from "../src/js/fftable.js";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "https://fftable.test/",
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
globalThis.location = dom.window.location;

after(() => dom.window.close());

function makeGrid(tableExtra = {}) {
    const grid = FFTable({
        fields: [
            { name: "id", title: "ID" },
            { name: "name", title: "Name" },
            { name: "qty", title: "Qty" },
        ],
        form: { pk: "id" },
        table: { deferLoading: true, sorting: "single", ...tableExtra },
    });
    grid.init();
    return grid;
}

test("shift+click stacks a second column even in single mode", () => {
    const grid = makeGrid();
    grid.doSort({}, "id");
    assert.deepEqual(grid.sort, [{ col: "id", sort: "asc" }]);
    grid.doSort({ shiftKey: true }, "name");
    assert.deepEqual(grid.sort, [
        { col: "id", sort: "asc" },
        { col: "name", sort: "asc" },
    ]);
    // the wire keeps both entries, mapped through queryColumns
    assert.deepEqual(grid.params.sort, [
        { col: "id", sort: "asc" },
        { col: "name", sort: "asc" },
    ]);
    // plain click in single mode still replaces the whole state
    grid.doSort({}, "qty");
    assert.deepEqual(grid.sort, [{ col: "qty", sort: "asc" }]);
});

test("shift+click cycles the stacked column asc, desc, removed", () => {
    const grid = makeGrid();
    grid.doSort({ shiftKey: true }, "id");
    grid.doSort({ shiftKey: true }, "name");
    grid.doSort({ shiftKey: true }, "name");
    assert.deepEqual(grid.sort, [
        { col: "id", sort: "asc" },
        { col: "name", sort: "desc" },
    ]);
    grid.doSort({ shiftKey: true }, "name");
    assert.deepEqual(grid.sort, [{ col: "id", sort: "asc" }]);
});

test("level markers appear for a shift-built stack in single mode", () => {
    const grid = makeGrid();
    grid.doSort({}, "id");
    assert.equal(grid.sidx("id"), ""); // single column, single mode: no marker
    grid.doSort({ shiftKey: true }, "name");
    assert.equal(grid.sidx("id"), "¹");
    assert.equal(grid.sidx("name"), "²");
});
