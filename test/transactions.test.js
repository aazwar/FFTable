import { test, after } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { readFile } from "node:fs/promises";
import { FFTable } from "../src/js/fftable.js";

const dom = new JSDOM("<!doctype html><html><body><div id='tx'></div></body></html>", {
    url: "https://fftable.test/",
    pretendToBeVisual: true,
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, "navigator", { configurable: true, value: dom.window.navigator });
globalThis.history = dom.window.history;
globalThis.location = dom.window.location;
globalThis.localStorage = dom.window.localStorage;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.Element = dom.window.Element;
globalThis.CustomEvent = dom.window.CustomEvent;
globalThis.csrfToken = "test-token";
// fetch() scrolls the container 100ms after resolving; jsdom has no layout
dom.window.Element.prototype.scroll = () => {};
// dialogs open during staged add/edit; jsdom cannot showModal
dom.window.HTMLDialogElement.prototype.showModal = () => {};
dom.window.HTMLDialogElement.prototype.close = () => {};
// localMatch accepts rows with unknown columns; keep the two suites' hosts apart
if (!document.getElementById("st")) {
    const host = document.createElement("div");
    host.id = "st";
    document.body.appendChild(host);
}

const ROWS = [
    { id: 1, name: "Alpha", qty: 5 },
    { id: 2, name: "Beta", qty: 2 },
    { id: 3, name: "Gamma", qty: 8 },
];

function makeGrid(extra = {}) {
    const grid = FFTable({
        table: {
            containerId: "tx",
            columns: ["name", "qty"],
            transactional: true,
            ...(extra.table ?? {}),
        },
        fields: [
            { name: "id", pk: true },
            { name: "name" },
            { name: "qty", type: "number" },
        ],
        form: { pk: "id", url: "/tx", ...(extra.form ?? {}) },
        ...extra.top,
    });
    grid.init();
    return grid;
}

// Wire the §2.3 envelope + §4.3 shapes the way the demo's stub server does.
let serverOps = [];
let failOp = null; // index whose op fails validation
function stubWire() {
    serverOps = [];
    failOp = null;
    globalThis.fetch = async (url, config) => {
        const body = JSON.parse(config.body);
        if (String(url).endsWith("/tx") && body.oper !== "bulk" && body.oper) {
            // single §4 op: echo the posted data as the stored row
            return new Response(
                JSON.stringify({ success: true, data: { ...body.data } }),
                { headers: { "Content-Type": "application/json" } },
            );
        }
        if (String(url).endsWith("/tx") && body.oper === "bulk") {
            if (failOp != null) {
                return new Response(
                    JSON.stringify({
                        success: false,
                        message: "The given data was invalid.",
                        data: { [String(failOp)]: { qty: "must be at least 1" } },
                    }),
                    { headers: { "Content-Type": "application/json" } },
                );
            }
            serverOps.push(...body.ops);
            return new Response(
                JSON.stringify({ success: true, data: { results: [] } }),
                { headers: { "Content-Type": "application/json" } },
            );
        }
        // grid fetch
        return new Response(
            JSON.stringify({ success: true, data: { subset: ROWS, total: ROWS.length } }),
            { headers: { "Content-Type": "application/json" } },
        );
    };
}

after(() => {
    delete globalThis.fetch;
    globalThis.window?.close?.();
});

test("a staged add while a fetch is in flight neither discards the response nor strands loading", async () => {
    const real = globalThis.fetch;
    let release = null;
    globalThis.fetch = () => new Promise((r) => (release = r));
    try {
        const grid = makeGrid({ table: { deferLoading: true } }); // no automatic first load: the one request below is the only one
        const inFlight = grid.fetch();
        grid.data = { name: "Delta", qty: 4 };
        grid.form.oper = "add";
        await grid.validate(); // staged between request and response
        release(
            new Response(JSON.stringify({ success: true, data: { subset: ROWS, total: ROWS.length } }), {
                headers: { "Content-Type": "application/json" },
            }),
        );
        await inFlight;
        assert.equal(grid.meta.loading, false); // the response still belonged to the newest request
        assert.deepEqual(grid.rows.map((r) => r.name), ["Alpha", "Beta", "Gamma", "Delta"]); // painted, the staged add on top of it
    } finally {
        globalThis.fetch = real;
    }
});

test("form ops stage locally without touching the wire", async () => {
    stubWire();
    const grid = makeGrid();
    await grid.fetch();
    // add
    grid.data = { id: "", name: "Delta", qty: 4 };
    grid.state.rowState.forEach((r) => (r.selected = false));
    grid.form.oper = "add";
    await grid.validate();
    assert.equal(grid.rows.length, 4);
    assert.equal(grid.state.pendingOps.length, 1);
    assert.equal(grid.state.pendingOps[0].oper, "add");
    assert.deepEqual(serverOps, []); // nothing posted yet
    assert.equal(grid.rows[0].name, "Delta");
    // edit
    grid.state.rowState[1].selected = true;
    grid.data = { ...grid.rows[1] };
    grid.form.oper = "edit";
    grid.data.qty = 9;
    await grid.validate();
    assert.equal(grid.rows[1].qty, 9);
    assert.equal(grid.state.pendingOps.length, 2);
    // del
    grid.data = { ...grid.rows[1] };
    grid.form.oper = "del";
    await grid.validate();
    assert.equal(grid.rows.length, 3);
    assert.equal(grid.state.pendingOps.length, 3);
    assert.equal(grid.state.pendingOps[2].oper, "del");
    assert.equal(grid.state.total, 3);
});

test("undoChange reverts each staged op kind exactly", async () => {
    stubWire();
    const grid = makeGrid();
    await grid.fetch();
    grid.data = { id: "", name: "Delta", qty: 4 };
    grid.state.rowState.forEach((r) => (r.selected = false));
    grid.form.oper = "add";
    await grid.validate();
    grid.state.rowState[0].selected = true;
    grid.data = { ...grid.rows[0] };
    grid.form.oper = "edit";
    grid.data.qty = 50;
    await grid.validate();
    const beforeDel = grid.rows.length;
    grid.state.rowState.forEach((r) => (r.selected = false));
    grid.state.rowState[1].selected = true;
    grid.data = { ...grid.rows[1] };
    grid.form.oper = "del";
    await grid.validate();
    assert.equal(grid.rows.length, beforeDel - 1);

    grid.undoChange(); // pop del
    assert.equal(grid.rows.length, beforeDel);
    grid.undoChange(); // pop edit
    assert.equal(grid.rows.find((r) => r.id === 1).qty, 5);
    grid.undoChange(); // pop add
    assert.equal(grid.rows.length, beforeDel - 1);
    assert.equal(grid.state.pendingOps.length, 0);
});

test("mergePending re-applies staged ops across a refetch (sort/page/search)", async () => {
    stubWire();
    const grid = makeGrid();
    await grid.fetch();
    grid.state.rowState[0].selected = true;
    grid.data = { ...grid.rows[0] };
    grid.form.oper = "edit";
    grid.data.name = "Alpha-edited";
    await grid.validate();
    grid.data = { ...grid.rows[0] };
    grid.form.oper = "del";
    await grid.validate();

    await grid.fetch(); // any refetch: server rows arrive stale
    assert.equal(grid.state.pendingOps.length, 2);
    assert.ok(!grid.rows.some((r) => r.id === 1), "staged del stays applied");
    assert.equal(grid.rows.find((r) => r.id === 2)?.name, "Beta");
    assert.ok(!grid.rows.some((r) => r.name === "Alpha-edited"), "staged edit touches the deleted row only");
    // staged edit on a surviving row
    grid.state.rowState[0].selected = true;
    grid.data = { ...grid.rows[0] };
    grid.form.oper = "edit";
    grid.data.qty = 99;
    await grid.validate();
    await grid.fetch();
    assert.equal(grid.rows.find((r) => r.id === 2).qty, 99);
});

test("commitChanges posts the §4.3 bulk shape, clears pending, refetches truth", async () => {
    stubWire();
    const grid = makeGrid();
    await grid.fetch();
    grid.data = { id: "", name: "Delta", qty: 4 };
    grid.state.rowState.forEach((r) => (r.selected = false));
    grid.form.oper = "add";
    await grid.validate();
    grid.state.rowState[2].selected = true; // Beta shifted right by the staged add
    grid.data = { ...grid.rows[2] };
    grid.form.oper = "edit";
    grid.data.qty = 7;
    await grid.validate();

    await grid.commitChanges();
    assert.equal(serverOps.length, 2);
    assert.equal(serverOps[0].oper, "add");
    assert.equal(serverOps[1].oper, "edit");
    assert.deepEqual(serverOps[1].data, { id: 2, name: "Beta", qty: 7 });
    assert.equal(grid.state.pendingOps.length, 0);
});

test("failed bulk keeps ops staged and maps per-index errors", async () => {
    stubWire();
    const grid = makeGrid();
    await grid.fetch();
    grid.state.rowState[1].selected = true;
    grid.data = { ...grid.rows[1] };
    grid.form.oper = "edit";
    grid.data.qty = 0;
    await grid.validate();
    failOp = 0;
    await grid.commitChanges();
    assert.equal(grid.state.pendingOps.length, 1); // staged, retryable
    assert.equal(grid.errors.qty, "must be at least 1");
    assert.deepEqual(serverOps, []);
});

test("editing or deleting a staged add folds into the add op", async () => {
    stubWire();
    const grid = makeGrid();
    await grid.fetch();
    // stage an add
    grid.data = { id: "", name: "Delta", qty: 4 };
    grid.state.rowState.forEach((r) => (r.selected = false));
    grid.form.oper = "add";
    await grid.validate();
    // edit the staged row: must fold into the add, not fork an edit op
    grid.state.rowState[0].selected = true;
    grid.data = { ...grid.rows[0], qty: 99 };
    grid.form.oper = "edit";
    await grid.validate();
    assert.equal(grid.state.pendingOps.length, 1);
    assert.equal(grid.state.pendingOps[0].oper, "add");
    assert.equal(grid.state.pendingOps[0].data.qty, 99);
    // delete the staged row: must unstage the add entirely
    grid.form.oper = "del";
    await grid.validate();
    assert.equal(grid.state.pendingOps.length, 0);
    assert.equal(grid.rows.length, 3);
    await grid.commitChanges();
    assert.deepEqual(serverOps, []); // nothing to commit — the add was cancelled
});

test("staged add survives a refetch and still folds edit/del", async () => {
    stubWire();
    const grid = makeGrid();
    await grid.fetch();
    grid.data = { id: "", name: "Delta", qty: 4 };
    grid.state.rowState.forEach((r) => (r.selected = false));
    grid.form.oper = "add";
    await grid.validate();
    await grid.fetch(); // refetch: the on-screen row is now a mergePending copy
    const di = grid.rows.findIndex((r) => r.name === "Delta");
    assert.ok(di >= 0); // staged add still on screen (appended after server rows)
    grid.state.rowState[di].selected = true;
    grid.data = { ...grid.rows[di], qty: 99 };
    grid.form.oper = "edit";
    await grid.validate();
    assert.equal(grid.state.pendingOps.length, 1); // folded, not forked
    assert.equal(grid.state.pendingOps[0].oper, "add");
    assert.equal(grid.rows[di].qty, 99); // the on-screen copy follows the edit
    await grid.commitChanges();
    assert.equal(serverOps.length, 1);
    assert.equal(serverOps[0].oper, "add");
    assert.equal(serverOps[0].data.qty, 99);
    assert.equal(serverOps[0].data.__temp, undefined); // marker never goes to the wire
});

test("quick filter keeps staged ops on screen", async () => {
    stubWire();
    const grid = makeGrid();
    await grid.fetch();
    grid.state.rowState[1].selected = true;
    grid.data = { ...grid.rows[1], qty: 20 };
    grid.form.oper = "edit";
    await grid.validate();
    grid.quick = "Beta";
    grid.applyQuickFilter(); // the wire branch rebuilds from _rawRows
    assert.equal(grid.state.pendingOps.length, 1);
    assert.equal(grid.rows.length, 1);
    assert.equal(grid.rows[0].qty, 20); // staged edit visible after filtering
});

test("discardChanges drops staged ops and refetches", async () => {
    stubWire();
    const grid = makeGrid();
    await grid.fetch();
    grid.data = { id: "", name: "Delta", qty: 4 };
    grid.state.rowState.forEach((r) => (r.selected = false));
    grid.form.oper = "add";
    await grid.validate();
    grid.discardChanges();
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(grid.state.pendingOps.length, 0);
    assert.equal(grid.rows.length, 3); // server truth again
});

test("stageOp records an app-owned op without local mutation", async () => {
    stubWire();
    const grid = makeGrid();
    await grid.fetch();
    grid.stageOp({ oper: "edit", pk: { id: 3 }, data: { id: 3, qty: 12 }, before: { id: 3, qty: 8 } });
    assert.equal(grid.state.pendingOps.length, 1);
    assert.equal(grid.rows.find((r) => r.id === 3).qty, 8); // caller owns the screen
    await grid.commitChanges();
    assert.deepEqual(serverOps[0].data, { id: 3, qty: 12 });
});

test("non-transactional grids post immediately (v1 unchanged)", async () => {
    stubWire();
    const grid = makeGrid({ table: { transactional: false } });
    await grid.fetch();
    grid.state.rowState[1].selected = true;
    grid.data = { ...grid.rows[1] };
    grid.form.oper = "edit";
    grid.data.qty = 6;
    await grid.validate();
    // §4 single post went straight out; no pending state exists
    assert.equal(grid.state.pendingOps.length, 0);
    assert.equal(serverOps.length, 0); // serverOps only records bulk ops
    assert.equal(grid.rows[1].qty, 6);
});

test("spec pins the §4.3 shapes this feature sends", async () => {
    const spec = await readFile(new URL("../spec/PROTOCOL.md", import.meta.url), "utf8");
    assert.match(spec, /### 4\.3 Bulk transactions/);
    assert.match(spec, /"oper": "bulk"/);
    assert.match(spec, /data.*keyed by op index/s);
    const src = await readFile(new URL("../src/js/fftable.js", import.meta.url), "utf8");
    assert.match(src, /oper: "bulk"/);
    assert.match(src, /mergePending/);
    // the footer pending bar renders commit/discard/undo in the component template
    const tpl = await readFile(new URL("../src/templates/table.html", import.meta.url), "utf8");
    assert.match(tpl, /state\.pendingOps\.length/);
    assert.match(tpl, /commitChanges\(\)/);
    assert.match(tpl, /undoChange\(\)/);
});
