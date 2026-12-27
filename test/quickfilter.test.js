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
globalThis.CustomEvent = dom.window.CustomEvent; // a repaint that had a selection dispatches a deselect event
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

const wire = (table) =>
    FFTable({
        fields: [{ name: "id", title: "ID" }, { name: "name", title: "Name" }, { name: "qty", title: "Qty" }],
        form: { pk: "id", url: "/form" },
        table: { containerId: "qf-wire", url: "/rows", quickFilter: true, deferLoading: true, ...table },
    });
const envelope = (data) =>
    new Response(JSON.stringify({ success: true, data }), { headers: { "content-type": "application/json" } });

test("a saved add, edit or delete survives the quick filter's repaint from the unfiltered rows", async () => {
    globalThis.csrfToken = "test-token";
    globalThis.fetch = async (url, config) => {
        const body = JSON.parse(config.body);
        if (body.oper) return envelope(body.oper === "del" ? true : body.data);
        return envelope({ subset: ROWS, total: ROWS.length });
    };
    try {
        const grid = wire();
        grid.init();
        await grid.fetch();
        grid.quick = "ltd";
        grid.applyQuickFilter(); // from here on the view and the unfiltered rows differ
        assert.deepEqual(grid.rows.map((r) => r.name), ["Beta Ltd"]);

        grid.state.rowState[0].selected = true;
        grid.data = { ...grid.rows[0], qty: 20 };
        grid.form.oper = "edit";
        await grid.validate();
        grid.quick = "";
        grid.applyQuickFilter();
        assert.equal(grid.rows.find((r) => r.name === "Beta Ltd").qty, 20); // the edit is not reverted

        grid.state.rowState.forEach((r) => (r.selected = false));
        grid.data = { name: "Delta Inc", qty: 3 };
        grid.form.oper = "add";
        await grid.validate();
        grid.quick = "delta";
        grid.applyQuickFilter();
        assert.deepEqual(grid.rows.map((r) => r.name), ["Delta Inc"]); // the added row is findable
        grid.quick = "";
        grid.applyQuickFilter();
        assert.deepEqual(grid.rows.map((r) => r.name), ["Delta Inc", "Alpha Corp", "Beta Ltd", "Gamma BV"]); // and still listed once

        grid.state.rowState[0].selected = true;
        grid.data = { ...grid.rows[0] };
        grid.form.oper = "del";
        await grid.validate();
        grid.applyQuickFilter();
        assert.deepEqual(grid.rows.map((r) => r.name), ["Alpha Corp", "Beta Ltd", "Gamma BV"]); // the deleted row does not come back
    } finally {
        globalThis.fetch = undefined;
        delete globalThis.csrfToken;
    }
});

test("quick filter works on a progressive grid, and loadMore still pages on the unfiltered rows", async () => {
    const pages = [
        [{ id: 1, name: "Alpha" }, { id: 2, name: "Beta" }],
        [{ id: 3, name: "Gamma" }, { id: 4, name: "Delta" }],
    ];
    globalThis.csrfToken = "test-token";
    const sent = [];
    globalThis.fetch = async (url, config) => {
        const pos = JSON.parse(config.body).pos;
        sent.push(pos);
        return envelope({ subset: pages[pos], total: 4 });
    };
    try {
        const grid = wire({ progressiveLoad: true, pageSize: 2 });
        grid.init();
        await grid.fetch();
        grid.quick = "beta";
        grid.applyQuickFilter();
        assert.deepEqual(grid.rows.map((r) => r.name), ["Beta"]); // narrowed, not emptied
        grid.quick = "";
        grid.applyQuickFilter();
        assert.equal(grid.rows.length, 2); // cleared: everything loaded is back
        grid.quick = "ta"; // thins the view to one row — the page count must not follow it
        grid.applyQuickFilter();
        await grid.loadMore();
        assert.deepEqual(sent, [0, 1]); // page 1, counted on the unfiltered rows
        assert.deepEqual(grid.rows.map((r) => r.name), ["Beta", "Delta"]); // the new page went through the same filter
        grid.quick = "";
        grid.applyQuickFilter();
        assert.deepEqual(grid.rows.map((r) => r.name), ["Alpha", "Beta", "Gamma", "Delta"]);
        await grid.loadMore();
        assert.deepEqual(sent, [0, 1]); // no third page to ask for
    } finally {
        globalThis.fetch = undefined;
        delete globalThis.csrfToken;
    }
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
