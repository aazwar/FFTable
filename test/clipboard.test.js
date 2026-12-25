import { test, after } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { toTsv } from "../src/js/exporting.js";
import { FFTable } from "../src/js/fftable.js";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "https://fftable.test/",
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
globalThis.location = dom.window.location;
globalThis.history = dom.window.history;
// the component reads the bare `navigator` global — route it to jsdom's
Object.defineProperty(globalThis, "navigator", { configurable: true, value: dom.window.navigator });
dom.window.HTMLElement.prototype.scroll = () => {};
// fetch() re-scrolls the container by id 100 ms after loading: keep one in the DOM
document.body.appendChild(Object.assign(document.createElement("div"), { id: "st" }));

after(() => dom.window.close());

const TITLES = ["Order", "Amount"];
const COLS = ["order", "amount"];

test("toTsv builds a header plus tab-separated rows that paste into spreadsheets", () => {
    const rows = [
        { order: "SO-1001", amount: 5000 },
        { order: "SO-1002", amount: 900 },
    ];
    assert.equal(toTsv(TITLES, COLS, rows), "Order\tAmount\nSO-1001\t5000\nSO-1002\t900");
});

test("toTsv empties null/undefined cells and flattens embedded tabs and newlines", () => {
    const rows = [{ order: null, amount: undefined }, { order: "a\tb", amount: "x\ny" }];
    assert.equal(toTsv(TITLES, COLS, rows), "Order\tAmount\n\t\na b\tx y");
});

test("copySelected writes TSV through the clipboard API", async () => {
    const grid = FFTable({
        fields: [
            { name: "order", title: "Order" },
            { name: "amount", title: "Amount" },
        ],
        form: { pk: "order" },
        table: {
            containerId: "st",
            data: [
                { order: "SO-1", amount: 100 },
                { order: "SO-2", amount: 200 },
            ],
            pageSize: 10,
        },
    });
    grid.init();
    await grid.fetch();
    // select the first row the way the checkbox handler does
    grid.state.rowState[0].selected = true;
    let written = null;
    Object.defineProperty(globalThis.window.navigator, "clipboard", {
        configurable: true,
        value: { writeText: async (t) => (written = t) },
    });
    grid.copySelected();
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(written, "Order\tAmount\nSO-1\t100");
});

test("the menu handler honors the actions.copySelected override with decoded rows", async () => {
    let received = null;
    const grid = FFTable({
        fields: [
            { name: "order", title: "Order" },
            { name: "amount", title: "Amount" },
        ],
        form: { pk: "order" },
        table: {
            containerId: "st",
            data: [{ order: "SO-9", amount: 5 }],
            pageSize: 10,
            actions: { copySelected: (rows) => (received = rows) },
        },
    });
    grid.init();
    await grid.fetch();
    grid.state.rowState[0].selected = true;
    // the template click expression: the override wins when it returns a value
    const handled = grid.table.actions.copySelected?.(grid.getSelectedData()) ?? grid.copySelected();
    assert.deepEqual(received, [{ order: "SO-9", amount: 5 }]);
    assert.ok(handled); // truthy → the default copySelected is skipped
});

test("copySelected with no selection is a no-op", async () => {
    const grid = FFTable({
        fields: [{ name: "order", title: "Order" }],
        form: { pk: "order" },
        table: { containerId: "st", data: [{ order: "SO-1" }], pageSize: 10 },
    });
    grid.init();
    await grid.fetch();
    let called = false;
    Object.defineProperty(globalThis.window.navigator, "clipboard", {
        configurable: true,
        value: { writeText: async () => (called = true) },
    });
    grid.copySelected();
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(called, false);
});
