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

function makeGrid(tableExtra = {}, topExtra = {}) {
    const grid = FFTable({
        ...topExtra,
        fields: [
            { name: "id", title: "ID" },
            { name: "name", title: "Name" },
            { name: "amount", title: "Amount", visible: false },
            { name: "internal", title: "Internal", hidden: true },
        ],
        form: { pk: "id" },
        table: { deferLoading: true, ...tableExtra },
    });
    grid.init();
    return grid;
}

test("cols/titles derive from visible non-hidden fields", () => {
    const grid = makeGrid();
    assert.deepEqual(grid.cols, ["id", "name"]);
    assert.deepEqual(grid.titles, ["ID", "Name"]);
    assert.ok(grid.menuFields.every((f) => f.name !== "internal"));
});

test("toggleColumn hides and restores", () => {
    const grid = makeGrid();
    grid.toggleColumn("name");
    assert.deepEqual(grid.cols, ["id"]);
    assert.deepEqual(grid.titles, ["ID"]);
    grid.toggleColumn("name");
    assert.deepEqual(grid.cols, ["id", "name"]);
    assert.deepEqual(grid.titles, ["ID", "Name"]);
});

test("the last visible column cannot be hidden", () => {
    const grid = makeGrid();
    grid.toggleColumn("id");
    grid.toggleColumn("name");
    assert.deepEqual(grid.cols, ["name"]);
    grid.toggleColumn("name");
    assert.deepEqual(grid.cols, ["name"]);
    const name = grid.fields.find((f) => f.name === "name");
    assert.equal(name.visible, true);
});

test("showAllColumns restores every non-hidden column", () => {
    const grid = makeGrid();
    grid.toggleColumn("id");
    assert.deepEqual(grid.cols, ["name"]);
    grid.showAllColumns();
    // amount starts visible:false in config; show-all wins over that too
    assert.deepEqual(grid.cols, ["id", "name", "amount"]);
});

test("layout persists under stateKey and restores into a new grid", () => {
    localStorage.clear();
    const grid = makeGrid({ stateKey: "k1" });
    grid.toggleColumn("name");
    // name was just toggled off; amount is config visible:false
    const saved = JSON.parse(localStorage.getItem("fftable.layout.k1"));
    assert.deepEqual(saved.hidden, ["name", "amount"]);

    const reloaded = makeGrid({ stateKey: "k1" });
    assert.deepEqual(reloaded.cols, ["id"]);
    assert.equal(reloaded.fields.find((f) => f.name === "name").visible, false);

    reloaded.showAllColumns();
    assert.deepEqual(JSON.parse(localStorage.getItem("fftable.layout.k1")).hidden, []);
});

test("a config-hidden column toggled on stays visible across a reload", () => {
    localStorage.clear();
    const grid = makeGrid({ stateKey: "k5" });
    grid.toggleColumn("amount");
    assert.deepEqual(grid.cols, ["id", "name", "amount"]);
    assert.deepEqual(JSON.parse(localStorage.getItem("fftable.layout.k5")).hidden, []);

    // the saved layout is the source of truth: absent from hidden = visible,
    // even when the config shipped the field with visible: false
    const reloaded = makeGrid({ stateKey: "k5" });
    assert.deepEqual(reloaded.cols, ["id", "name", "amount"]);
    assert.equal(reloaded.fields.find((f) => f.name === "amount").visible, true);

    // and the user can still put it back, persistently
    reloaded.toggleColumn("amount");
    const again = makeGrid({ stateKey: "k5" });
    assert.deepEqual(again.cols, ["id", "name"]);
});

test("unknown columns are dropped and corrupt entries behave like no layout", () => {
    localStorage.clear();
    localStorage.setItem(
        "fftable.layout.k2",
        JSON.stringify({ v: 1, widths: { name: 180, ghost: 999, id: -5 }, hidden: ["ghost2"] }),
    );
    const grid = makeGrid({ stateKey: "k2" });
    assert.deepEqual(grid.colWidths, { name: 180 });
    // the layout is authoritative for fields it lists: amount is absent from
    // its hidden list, so the config's visible: false gives way
    assert.deepEqual(grid.cols, ["id", "name", "amount"]);

    localStorage.setItem("fftable.layout.k3", "{corrupt");
    const other = makeGrid({ stateKey: "k3" });
    assert.deepEqual(other.cols, ["id", "name"]);
});

test("drag resizes, clamps to 40px, and mouseup persists", () => {
    localStorage.clear();
    const grid = makeGrid({ stateKey: "k4" });
    grid.colWidths.name = 100;

    grid.startColumnResize(
        { button: 0, clientX: 100, preventDefault() {} },
        "name",
    );
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 160, buttons: 1 }));
    assert.equal(grid.colWidths.name, 160);
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 0, buttons: 1 }));
    assert.equal(grid.colWidths.name, 40); // clamp

    window.dispatchEvent(new MouseEvent("mouseup"));
    assert.equal(
        JSON.parse(localStorage.getItem("fftable.layout.k4")).widths.name,
        40,
    );
});

test("RTL flips the drag direction", () => {
    const grid = makeGrid({}, { locale: "ar" });
    grid.colWidths.name = 100;
    grid.startColumnResize(
        { button: 0, clientX: 100, preventDefault() {} },
        "name",
    );
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 160, buttons: 1 }));
    assert.equal(grid.colWidths.name, 40); // +60 px to the right shrinks in RTL
    window.dispatchEvent(new MouseEvent("mouseup"));
});

test("arrow keys resize and resetColumnWidth clears", () => {
    const grid = makeGrid();
    grid.colWidths.name = 100;
    grid.resizeColumnByKey({ key: "ArrowRight", preventDefault() {} }, "name");
    assert.equal(grid.colWidths.name, 108);
    grid.resizeColumnByKey({ key: "ArrowLeft", preventDefault() {} }, "name");
    assert.equal(grid.colWidths.name, 100);
    grid.resetColumnWidth("name");
    assert.ok(!("name" in grid.colWidths));
});
test("a layout entry with an unexpected version is ignored wholesale", () => {
    localStorage.clear();
    localStorage.setItem(
        "fftable.layout.k6",
        JSON.stringify({ v: 2, widths: { name: 200 }, hidden: ["name"] }),
    );
    const grid = makeGrid({ stateKey: "k6" });
    assert.deepEqual(grid.cols, ["id", "name"]);
    assert.deepEqual(grid.colWidths, {});
});

test("first resize of an uncaptured column starts from its rendered width", () => {
    localStorage.clear();
    const grid = makeGrid({ stateKey: "k5" });
    // a saved layout predates "name": widths map non-empty, name missing
    grid.colWidths.id = 90;
    const host = document.createElement("div");
    host.id = grid.table.containerId;
    host.innerHTML = '<table><tr><th data-col="id"></th><th data-col="name"></th></tr></table>';
    document.body.appendChild(host);
    for (const th of host.querySelectorAll("th")) {
        Object.defineProperty(th, "offsetWidth", { value: 120, configurable: true });
    }
    grid.startColumnResize({ button: 0, clientX: 10, preventDefault() {} }, "name");
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 70, buttons: 1 }));
    assert.equal(grid.colWidths.name, 180); // 120 + 60, not 0 + 60
    window.dispatchEvent(new MouseEvent("mouseup"));
    grid.resizeColumnByKey({ key: "ArrowRight", preventDefault() {} }, "id");
    assert.equal(grid.colWidths.id, 128); // recaptured 120 + 8, not 40
    host.remove();
});

test("hiding a column drops it from the active sort", () => {
    const grid = makeGrid({ sort: [{ col: "name", sort: "asc" }] });
    assert.equal(grid.sort.length, 1);
    grid.toggleColumn("name");
    assert.deepEqual(grid.sort, []);
    grid.toggleColumn("name");
    assert.deepEqual(grid.sort, []); // the purge is one-way
});

test("a restored layout drops the configured sort of columns it hides", () => {
    localStorage.clear();
    localStorage.setItem("fftable.layout.k7", JSON.stringify({ v: 1, hidden: ["name"] }));
    const grid = makeGrid({ stateKey: "k7", sort: [{ col: "name", sort: "asc" }] });
    assert.deepEqual(grid.sort, []);
    // name is hidden by the layout; amount is not, so the config's
    // visible: false gives way and amount renders
    assert.deepEqual(grid.cols, ["id", "amount"]);
});

test("a header click sorts by that column; the resize handle and unsortable columns stay inert", () => {
    const grid = makeGrid({ data: [{ id: 2, name: "b" }, { id: 1, name: "a" }] });
    grid.fetch = async () => {}; // the sort state is under test, not the reload
    const th = document.createElement("th");
    const title = document.createElement("span");
    const handle = document.createElement("div");
    handle.setAttribute("role", "slider"); // the column-resize grip inside the header
    th.append(title, handle);

    grid.headerClick({ target: handle }, "name");
    assert.deepEqual(grid.sort, []); // a click that ends on the grip was a resize

    grid.headerClick({ target: title }, "name");
    assert.deepEqual(grid.sort, [{ col: "name", sort: "asc" }]);
    grid.headerClick({ target: th, shiftKey: true }, "id");
    assert.deepEqual(grid.sort, [
        { col: "name", sort: "asc" },
        { col: "id", sort: "asc" },
    ]); // shift+click still stacks

    const locked = FFTable({
        fields: [{ name: "id", title: "ID" }, { name: "name", title: "Name", sortable: false }],
        form: { pk: "id" },
        table: { deferLoading: true, data: [{ id: 1, name: "a" }] },
    });
    locked.init();
    locked.fetch = async () => {};
    locked.headerClick({ target: title }, "name");
    assert.deepEqual(locked.sort, []);
});

test("a lock set on table.sortable holds, and a field's own sortable still wins", () => {
    const grid = makeGrid({ sortable: { name: false, amount: true } });
    grid.fetch = async () => {};
    assert.equal(grid.ariaSort("name"), undefined); // locked on the table: no sort affordance
    assert.equal(grid.ariaSort("amount"), "none"); // unlocked on the table, for a field without its own word
    grid.headerClick({}, "name");
    assert.deepEqual(grid.sort, []);
    grid.headerClick({}, "id");
    assert.deepEqual(grid.sort, [{ col: "id", sort: "asc" }]); // untouched columns sort as before

    const own = FFTable({
        fields: [{ name: "id", title: "ID", sortable: false }, { name: "name", title: "Name" }],
        form: { pk: "id" },
        table: { sortable: { id: true }, deferLoading: true },
    });
    own.init();
    assert.equal(own.ariaSort("id"), undefined); // the field says no, whatever the table says
    assert.equal(own.ariaSort("name"), "none"); // a field without its own word follows the table
});

test("setFooterVal updates the footer cell the template renders under that column", () => {
    const grid = makeGrid({ footerData: [[{ name: "id", value: 0 }, { name: "name", value: "Page total" }]] });
    grid.setFooterVal("id", 123);
    assert.equal(grid.footerCell(grid.table.footerData[0], "id").value, 123);
    assert.equal(grid.footerCell(grid.table.footerData[0], "internal").value, undefined); // a column the row does not carry gets an empty cell
});
