import { test, after } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";
import { FFTable } from "../src/js/fftable.js";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "https://fftable.test/",
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
globalThis.location = dom.window.location;
globalThis.history = dom.window.history;
globalThis.CustomEvent = dom.window.CustomEvent;
dom.window.HTMLElement.prototype.scroll = () => {};
document.body.appendChild(Object.assign(document.createElement("div"), { id: "grp" }));

after(() => dom.window.close());

const ROWS = [
    { id: 1, customer: "Alpha", order: "SO-1", amount: 100 },
    { id: 2, customer: "Beta", order: "SO-2", amount: 200 },
    { id: 3, customer: "Alpha", order: "SO-3", amount: 300 },
    { id: 4, customer: "Gamma", order: "SO-4", amount: 400 },
    { id: 5, customer: "Beta", order: "SO-5", amount: 500 },
    { id: 6, customer: "Alpha", order: "SO-6", amount: 400 },
];

test("the group count badge is the inline pill, not the corner-anchored one", async () => {
    // the corner-anchored .ff-badge was built for the toolbar funnel button;
    // in a group row it floats out of its cell and gets covered by the
    // neighbouring background (clipped under the header on the first row)
    const tableHtml = (await import("../src/templates/table.html")).default;
    assert.match(tableHtml, /class="ff-badge ff-badge-inline" x-text="group\.count"/);
    const presetCss = readFileSync(new URL("../src/css/preset.css", import.meta.url), "utf8");
    assert.match(presetCss, /\.ff-badge-inline\s*{[^}]*position: static/);
    await makeGrid({ groupBy: "customer", data: ROWS, deferLoading: true }).fetch(); // still renders fine
});

function makeGrid(extra = {}) {
    const grid = FFTable({
        fields: [
            { name: "customer", title: "Customer" },
            { name: "order", title: "Order" },
            { name: "amount", title: "Amount", type: "number" },
        ],
        form: { pk: "id" },
        table: { containerId: "grp", data: ROWS, pageSize: 10, ...extra },
    });
    return grid;
}

test("without groupBy rowGroups is a single identity block preserving row order", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    assert.equal(grid.rowGroups.length, 1);
    assert.deepEqual(
        grid.rowGroups[0].rows.map((r) => r.idx),
        [0, 1, 2, 3, 4, 5],
    );
});

test("groupBy collects members into first-appearance blocks with original indices", async () => {
    const grid = makeGrid({ groupBy: "customer" });
    grid.init();
    await grid.fetch();
    assert.deepEqual(
        grid.rowGroups.map((g) => g.value),
        ["Alpha", "Beta", "Gamma"],
    ); // first appearance order, deduplicated
    assert.deepEqual(
        grid.rowGroups[0].rows.map((r) => r.idx),
        [0, 2, 5],
    ); // all Alpha rows live in the first block
    assert.equal(grid.rowGroups[1].count, 2);
});

test("group sums cover purely numeric columns and skip non-numeric ones", async () => {
    const grid = makeGrid({ groupBy: "customer" });
    grid.init();
    await grid.fetch();
    const alpha = grid.rowGroups[0];
    assert.equal(alpha.sums.amount, 800); // 100 + 300 + 400
    assert.equal("order" in alpha.sums, false); // string column: no sum, not a fake 0
});

test("a group with a blank or boolean cell gets no sum — null is not 0 and true is not 1", async () => {
    const grid = makeGrid({
        groupBy: "customer",
        data: [
            { id: 1, customer: "Alpha", order: "a", amount: 100 },
            { id: 2, customer: "Alpha", order: "b", amount: null },
            { id: 3, customer: "Beta", order: "c", amount: "300" },
            { id: 4, customer: "Beta", order: "d", amount: "" },
            { id: 5, customer: "Gamma", order: "e", amount: true },
            { id: 6, customer: "Gamma", order: "f", amount: false },
            { id: 7, customer: "Delta", order: "g", amount: "300" },
            { id: 8, customer: "Delta", order: "h", amount: "400" },
        ],
    });
    grid.init();
    await grid.fetch();
    const [alpha, beta, gamma, delta] = grid.rowGroups;
    assert.equal("amount" in alpha.sums, false); // null: a blank cell
    assert.equal("amount" in beta.sums, false); // "": a blank cell
    assert.equal("amount" in gamma.sums, false); // booleans are not numbers
    assert.equal(delta.sums.amount, 700); // numeric strings still add up
});

test("sums skip the group column itself", async () => {
    const grid = makeGrid({ groupBy: "customer" });
    grid.init();
    await grid.fetch();
    assert.equal("customer" in grid.rowGroups[0].sums, false);
});

test("toggleGroup hides members but keeps count, sums and this.rows intact", async () => {
    const grid = makeGrid({ groupBy: "customer" });
    grid.init();
    await grid.fetch();
    const before = grid.rows.length;
    grid.toggleGroup("Alpha");
    const alpha = grid.rowGroups.find((g) => g.key === "Alpha");
    assert.equal(alpha.collapsed, true);
    assert.equal(alpha.rows.length, 0); // members not rendered
    assert.equal(alpha.count, 3); // marker still announces the real size
    assert.equal(alpha.sums.amount, 800);
    assert.equal(grid.rows.length, before); // flat rows untouched — selection/export safe
});

test("a collapsed null group hides its rows from the cursor under the same key it was grouped with", async () => {
    const grid = makeGrid({
        groupBy: "customer",
        data: [
            { id: 1, customer: null, order: "a", amount: 1 },
            { id: 2, customer: "Alpha", order: "b", amount: 2 },
        ],
    });
    grid.init();
    await grid.fetch();
    grid.toggleGroup(grid.rowGroups[0].key);
    assert.equal(grid.rowGroups[0].collapsed, true);
    assert.equal(grid.isRowHidden(0), true); // used to compare the literal "null" against the sentinel
    assert.equal(grid.isRowHidden(1), false);
});

test("selection survives collapsing and expanding a group", async () => {
    const grid = makeGrid({ groupBy: "customer", selection: "multiple", selectionCheckbox: true });
    grid.init();
    await grid.fetch();
    grid.state.rowState[0].selected = true; // an Alpha row
    grid.toggleGroup("Alpha"); // collapse
    grid.toggleGroup("Alpha"); // expand again
    assert.equal(grid.state.rowState[0].selected, true);
});

test("End skips rows hidden by a collapsed group", async () => {
    const grid = makeGrid({ groupBy: "customer" });
    grid.init();
    await grid.fetch();
    grid.toggleGroup("Alpha"); // idx 0, 2, 5 hidden — 5 is the last row
    const e = { code: "End", ctrlKey: false, metaKey: false, prevented: false, preventDefault() { this.prevented = true; } };
    grid.handleKeyboardShortcut(e);
    assert.equal(grid.state.cursorIndex, 4); // last VISIBLE row (Beta member idx 4)
});

test("arrows skip hidden rows in both directions", async () => {
    const grid = makeGrid({ groupBy: "customer" });
    grid.init();
    await grid.fetch();
    grid.toggleGroup("Beta"); // idx 1 and 4 hidden
    grid.state.cursorIndex = 0;
    grid.handleKeyboardShortcut({ code: "ArrowDown", shiftKey: false, prevented: false, preventDefault() {} });
    assert.equal(grid.state.cursorIndex, 2); // skipped idx 1
    grid.handleKeyboardShortcut({ code: "ArrowDown", shiftKey: false, prevented: false, preventDefault() {} });
    assert.equal(grid.state.cursorIndex, 3); // skipped idx 4
    grid.handleKeyboardShortcut({ code: "ArrowUp", shiftKey: false, prevented: false, preventDefault() {} });
    assert.equal(grid.state.cursorIndex, 2);
});

test("the sum guard skips formatters that expect a row", async () => {
    // the marker cell renders a sum, which has no row: formatters declared the
    // documented (value, name, row) way would crash on null — the template must
    // pass them the raw number instead
    const table = (await import("../src/templates/table.html")).default;
    assert.ok(table.includes("table.formatter[col].length < 3"));
});

test("null and the literal string null stay separate groups", async () => {
    const rows = [
        { id: 1, customer: null, order: "A", amount: 1 },
        { id: 2, customer: "null", order: "B", amount: 2 },
    ];
    const grid = FFTable({
        fields: [
            { name: "customer", title: "Customer" },
            { name: "order", title: "Order" },
            { name: "amount", title: "Amount", type: "number" },
        ],
        form: { pk: "id" },
        table: { containerId: "grp", data: rows, pageSize: 10, groupBy: "customer" },
    });
    grid.init();
    await grid.fetch();
    assert.equal(grid.rowGroups.length, 2); // was 1 merged block before the sentinel
});

test("quick filter rebuilds groups from the narrowed rows", async () => {
    const grid = makeGrid({ groupBy: "customer" });
    grid.init();
    await grid.fetch();
    grid.quick = "SO-4"; // only Gamma's row matches any visible column
    grid.applyQuickFilter();
    await new Promise((r) => setTimeout(r, 0)); // data mode refetches
    assert.deepEqual(
        grid.rowGroups.map((g) => g.value),
        ["Gamma"],
    );
});
