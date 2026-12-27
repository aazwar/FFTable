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
globalThis.history = dom.window.history;
// the component dispatches CustomEvent on the jsdom window — use jsdom's class,
// not the Node global (cross-realm events are rejected)
globalThis.CustomEvent = dom.window.CustomEvent;
dom.window.HTMLElement.prototype.scroll = () => {};
document.body.appendChild(Object.assign(document.createElement("div"), { id: "kbd" }));

after(() => dom.window.close());

const ROWS = Array.from({ length: 5 }, (_, i) => ({ id: i + 1, name: `Row ${i + 1}` }));

// stub keyboard event: only the fields handleKeyboardShortcut reads
const ev = (code, mods = {}) => ({
    code,
    shiftKey: !!mods.shift,
    ctrlKey: !!mods.ctrl,
    metaKey: !!mods.meta,
    prevented: false,
    preventDefault() {
        this.prevented = true;
    },
});

function makeGrid(selection = "multiple") {
    const grid = FFTable({
        fields: [
            { name: "id", title: "ID" },
            { name: "name", title: "Name" },
        ],
        form: { pk: "id" },
        table: {
            containerId: "kbd",
            data: ROWS,
            pageSize: 10,
            ...(selection ? { selection, selectionCheckbox: true } : {}),
        },
    });
    return grid;
}

test("arrow keys move the cursor and clamp at both ends", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    assert.equal(grid.state.cursorIndex, 0);
    grid.handleKeyboardShortcut(ev("ArrowDown"));
    assert.equal(grid.state.cursorIndex, 1);
    grid.handleKeyboardShortcut(ev("Home"));
    grid.handleKeyboardShortcut(ev("ArrowUp"));
    assert.equal(grid.state.cursorIndex, 0); // floor clamp
    grid.handleKeyboardShortcut(ev("End"));
    assert.equal(grid.state.cursorIndex, 4);
    grid.handleKeyboardShortcut(ev("ArrowDown"));
    assert.equal(grid.state.cursorIndex, 4); // ceiling clamp
});

test("Space toggles the row under the cursor; PageUp and PageDown move by a viewport of rows", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    Object.defineProperty(document.getElementById("kbd"), "clientHeight", { value: 480, configurable: true }); // ten rows of 48px
    grid.handleKeyboardShortcut(ev("Space"));
    assert.deepEqual(grid.selection, [0]); // Space selects, as the selection demo promises
    grid.handleKeyboardShortcut(ev("Space"));
    assert.deepEqual(grid.selection, []); // …and toggles back
    grid.handleKeyboardShortcut(ev("End"));
    grid.handleKeyboardShortcut(ev("PageUp"));
    assert.equal(grid.state.cursorIndex, 0); // a viewport back from the last row, clamped
    grid.handleKeyboardShortcut(ev("PageDown"));
    assert.equal(grid.state.cursorIndex, 4); // forward again, clamped at the end
});

test("plain Home and End jump to the first and last row", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    grid.state.cursorIndex = 2;
    const e = ev("End");
    grid.handleKeyboardShortcut(e);
    assert.equal(grid.state.cursorIndex, 4);
    assert.ok(e.prevented);
    grid.handleKeyboardShortcut(ev("Home"));
    assert.equal(grid.state.cursorIndex, 0);
});

test("Enter selects the row under the cursor", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    const e = ev("Enter");
    grid.handleKeyboardShortcut(e);
    assert.equal(grid.state.rowState[0].selected, true);
    assert.ok(e.prevented);
});

test("Shift+ArrowDown extends the selection range", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    grid.handleKeyboardShortcut(ev("Enter")); // anchor row 0
    grid.handleKeyboardShortcut(ev("ArrowDown", { shift: true }));
    assert.equal(grid.state.cursorIndex, 1);
    assert.equal(grid.state.rowState[0].selected, true);
    assert.equal(grid.state.rowState[1].selected, true);
    assert.equal(grid.state.rowState[2].selected, false);
});

test("Escape clears the selection", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    grid.handleKeyboardShortcut(ev("KeyA", { ctrl: true })); // select all
    assert.equal(grid.state.rowState.filter((s) => s.selected).length, 5);
    const e = ev("Escape");
    grid.handleKeyboardShortcut(e);
    assert.equal(grid.state.rowState.some((s) => s.selected), false);
    assert.ok(e.prevented);
});

test("Enter keeps working after a filter shrinks the row set", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    grid.handleKeyboardShortcut(ev("End"));
    assert.equal(grid.state.cursorIndex, 4);
    // quick filter narrows the rows; the cursor must follow, not stay at 4
    grid.quick = "Row 2";
    grid.applyQuickFilter();
    await new Promise((r) => setTimeout(r, 0)); // data mode refetches
    assert.equal(grid.rows.length, 1);
    assert.equal(grid.state.cursorIndex, 0);
    const e = ev("Enter");
    grid.handleKeyboardShortcut(e);
    assert.equal(grid.state.rowState[0].selected, true); // was a dead key before the clamp
});

test("Enter is a no-op on a grid with selection disabled", async () => {
    // the default is "single"; only an explicit false removes selection
    const grid = FFTable({
        fields: [
            { name: "id", title: "ID" },
            { name: "name", title: "Name" },
        ],
        form: { pk: "id" },
        table: { containerId: "kbd", data: ROWS, pageSize: 10, selection: false },
    });
    grid.init();
    await grid.fetch();
    const e = ev("Enter");
    grid.handleKeyboardShortcut(e);
    assert.equal(grid.state.rowState.some((s) => s.selected), false);
    assert.ok(e.prevented); // consumed either way: no page scroll
});
