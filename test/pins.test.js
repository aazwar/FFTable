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
globalThis.MouseEvent = dom.window.MouseEvent;

// jsdom keeps timers alive and would hang the test process otherwise.
after(() => dom.window.close());

function makeGrid(tableExtra = {}, topExtra = {}, fields = undefined) {
    const grid = FFTable({
        ...topExtra,
        fields: fields ?? [
            { name: "id", title: "ID" },
            { name: "name", title: "Name" },
            { name: "qty", title: "Qty" },
            { name: "site", title: "Site" },
            { name: "ghost", title: "Ghost", hidden: true },
        ],
        form: { pk: "id" },
        table: { deferLoading: true, ...tableExtra },
    });
    grid.init();
    return grid;
}

test("pinning reorders columns into edge runs without mutating order", () => {
    const grid = makeGrid();
    const name = grid.fields.find((f) => f.name === "name");
    const orderBefore = name.order;
    name.pin = "left";
    grid.buildCols();
    assert.deepEqual(grid.cols, ["name", "id", "qty", "site"]);
    name.pin = "";
    grid.buildCols();
    assert.deepEqual(grid.cols, ["id", "name", "qty", "site"]);
    assert.equal(name.order, orderBefore);
});

test("pinStyle sums the widths of the pinned run before the column", () => {
    const grid = makeGrid();
    grid.colWidths = { id: 100, name: 120, qty: 90, site: 80 };
    const name = grid.fields.find((f) => f.name === "name");
    name.pin = "left";
    grid.buildCols();
    // a single left pin is the whole run: it carries the seam shadow itself
    assert.equal(grid.pinStyle("name"), "inset-inline-start: 0px; box-shadow: 4px 0 8px -4px rgba(0,0,0,0.15)");

    grid.fields.find((f) => f.name === "qty").pin = "left";
    grid.buildCols();
    assert.deepEqual(grid.cols, ["name", "qty", "id", "site"]);
    assert.equal(grid.pinStyle("qty"), "inset-inline-start: 120px; box-shadow: 4px 0 8px -4px rgba(0,0,0,0.15)");
    // qty closes the left run, so it carries the seam shadow; name does not
    assert.ok(grid.pinStyle("qty").includes("box-shadow: 4px"));
    assert.ok(!grid.pinStyle("name").includes("box-shadow"));

    grid.fields.find((f) => f.name === "site").pin = "right";
    grid.buildCols();
    assert.equal(grid.pinStyle("site"), "inset-inline-end: 0px; box-shadow: -4px 0 8px -4px rgba(0,0,0,0.15)");
    assert.equal(grid.pinStyle("id"), "");
});

test("the selection column pins implicitly and its width counts", () => {
    const grid = makeGrid({ selection: "multiple", selectionCheckbox: true });
    grid.colWidths = { __selection: 44, id: 100, name: 120, qty: 90, site: 80 };
    grid.fields.find((f) => f.name === "name").pin = "left";
    grid.buildCols();
    assert.equal(grid.pinSide("__selection"), "left");
    assert.equal(grid.pinStyle("__selection"), "inset-inline-start: 0px");
    assert.equal(grid.pinStyle("name"), "inset-inline-start: 44px; box-shadow: 4px 0 8px -4px rgba(0,0,0,0.15)");
});

test("cyclePin walks left, right, off and persists", () => {
    localStorage.clear();
    const grid = makeGrid({ stateKey: "p1" });
    const f = grid.fields.find((x) => x.name === "qty");
    grid.cyclePin(f);
    assert.equal(f.pin, "left");
    assert.deepEqual(grid.cols, ["qty", "id", "name", "site"]);
    grid.cyclePin(f);
    assert.equal(f.pin, "right");
    // the only right pin goes to the very end
    assert.deepEqual(grid.cols, ["id", "name", "site", "qty"]);
    grid.cyclePin(f);
    assert.equal(f.pin, "");
    assert.deepEqual(grid.cols, ["id", "name", "qty", "site"]);
    grid.cyclePin(f);
    const saved = JSON.parse(localStorage.getItem("fftable.layout.p1"));
    assert.equal(saved.pins.qty, "left");
});

test("a saved layout restores pins and drops unknown names", () => {
    localStorage.clear();
    localStorage.setItem(
        "fftable.layout.p2",
        JSON.stringify({ v: 1, pins: { qty: "left", ghost: "left", site: "diagonal" } }),
    );
    const grid = makeGrid({ stateKey: "p2" });
    assert.deepEqual(grid.cols, ["qty", "id", "name", "site"]);
    assert.equal(grid.fields.find((f) => f.name === "site").pin, undefined);
});

test("pinning a column missing from a restored layout captures its width", () => {
    localStorage.clear();
    localStorage.setItem("fftable.layout.p3", JSON.stringify({ v: 1, widths: { id: 100 } }));
    const grid = makeGrid({ stateKey: "p3" });
    assert.deepEqual(grid.colWidths, { id: 100 });
    const host = document.createElement("div");
    host.id = grid.table.containerId;
    host.innerHTML =
        '<table><tr><th data-col="id"></th><th data-col="name"></th><th data-col="qty"></th><th data-col="site"></th></tr></table>';
    document.body.appendChild(host);
    for (const th of host.querySelectorAll("th")) {
        Object.defineProperty(th, "offsetWidth", { value: 120, configurable: true });
    }
    // pin two columns: without explicit order the band keeps config order,
    // so the run is [name, qty]; the second pin's offset must use real
    // widths, not ?? 0
    grid.cyclePin(grid.fields.find((f) => f.name === "qty"));
    assert.deepEqual(grid.colWidths, { id: 120, name: 120, qty: 120, site: 120 });
    grid.cyclePin(grid.fields.find((f) => f.name === "name"));
    assert.equal(grid.pinStyle("name"), "inset-inline-start: 0px");
    assert.equal(grid.pinStyle("qty"), "inset-inline-start: 120px; box-shadow: 4px 0 8px -4px rgba(0,0,0,0.15)");
    host.remove();
});

test("afterConstruct captures widths when pins have none", () => {
    localStorage.clear();
    const grid = makeGrid({}, {}, [
        { name: "id", title: "ID" },
        { name: "name", title: "Name", pin: "left" },
    ]);
    const host = document.createElement("div");
    host.id = grid.table.containerId;
    host.innerHTML = '<table><tr><th data-col="id"></th><th data-col="name"></th></tr></table>';
    document.body.appendChild(host);
    for (const th of host.querySelectorAll("th")) {
        Object.defineProperty(th, "offsetWidth", { value: 110, configurable: true });
    }
    grid.capturePinWidths();
    assert.deepEqual(grid.colWidths, { id: 110, name: 110 });
    host.remove();
});
