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
globalThis.csrfToken = "test-token"; // fetchData refuses to send without one
const realFetch = globalThis.fetch;
// fetch() re-scrolls the container 100 ms after loading; jsdom has no scroller
dom.window.HTMLElement.prototype.scroll = () => {};
// fetch() re-scrolls the container by id 100 ms after loading: keep one in the DOM
document.body.appendChild(Object.assign(document.createElement("div"), { id: "st" }));

after(() => dom.window.close());

const ROWS = [
    { id: 1, name: "Alpha Corp", qty: 12500 },
    { id: 2, name: "Beta Ltd", qty: 900 },
    { id: 3, name: "Gamma BV", qty: 210 },
];

function makeGrid(stateKey, fields = undefined, quickFilter = true) {
    const grid = FFTable({
        fields: fields ?? [
            { name: "id", title: "ID" },
            { name: "name", title: "Name", searchable: "like", filter: { op: "LIKE" } },
            { name: "qty", title: "Qty" },
        ],
        form: { pk: "id" },
        table: {
            data: ROWS,
            pageSize: 2,
            quickFilter,
            containerId: "st",
            ...(stateKey ? { stateKey } : {}),
        },
    });
    return grid;
}

test("a saved state restores filter, search, quick filter and page", async () => {
    localStorage.clear();
    localStorage.setItem(
        "fftable.layout.s1",
        JSON.stringify({
            v: 1,
            widths: { id: 90 },
            hidden: ["qty"],
            pins: { name: "left" },
            state: {
                pos: 2,
                search: "ltd",
                quick: "beta",
                filter: [{ name: "name", value: "beta", value2: "" }],
            },
        }),
    );
    const grid = makeGrid("s1");
    grid.init();
    await grid.fetch();
    // pos 2 was restored, but the filters leave 1 row: localPage clamps to the
    // last page, mirroring pageFromResponse
    assert.equal(grid.params.pos, 0);
    assert.equal(grid.params.search, "ltd");
    assert.equal(grid.quick, "beta");
    // the filter value merged onto the config-defined panel entry
    assert.equal(grid.params.filter.find((e) => e.name === "name").value, "beta");
    // the whole pipeline applied it: quick "beta" + filter "beta" + search "ltd"
    assert.deepEqual(grid.rows, [ROWS[1]]);
    assert.equal(grid.cols.includes("qty"), false); // hidden restored as before
});

test("a saved filter entry for an unknown column is ignored", async () => {
    localStorage.clear();
    localStorage.setItem(
        "fftable.layout.s2",
        JSON.stringify({
            v: 1,
            state: { filter: [{ name: "ghost", value: "x" }, { name: "qty", value: "y" }] },
        }),
    );
    const grid = makeGrid("s2");
    grid.init();
    assert.equal(grid.params.filter.find((e) => e.name === "name").value, "");
    // qty is a real field but has no panel entry (not searchable) — ignored too
    assert.equal(grid.params.filter.some((e) => e.name === "qty"), false);
});

test("fetch and applyQuickFilter snapshot the current state", async () => {
    localStorage.clear();
    const grid = makeGrid("s3");
    grid.init();
    await grid.fetch();
    grid.quick = "gamma";
    grid.applyQuickFilter();
    const saved = JSON.parse(localStorage.getItem("fftable.layout.s3"));
    assert.equal(saved.state.quick, "gamma");
    assert.ok(saved.state.filter.length === 0); // empty panel entries are not persisted
    grid.params.pos = 0;
    await grid.fetch();
    const again = JSON.parse(localStorage.getItem("fftable.layout.s3"));
    assert.equal(again.state.quick, "gamma"); // survives a plain fetch too
    assert.equal(again.state.pos, 0);
});

test("a pre-state layout (v:1 without state) still loads", async () => {
    localStorage.clear();
    localStorage.setItem(
        "fftable.layout.s4",
        JSON.stringify({ v: 1, widths: { id: 120 }, hidden: ["qty"] }),
    );
    const grid = makeGrid("s4");
    grid.init();
    assert.equal(grid.colWidths.id, 120);
    assert.equal(grid.params.pos, 0);
    assert.equal(grid.quick, "");
    // params.search has no default key: untouched means undefined, not ""
    assert.equal(grid.params.search ?? "", "");
});

test("resetState clears storage and restores config defaults", async () => {
    localStorage.clear();
    localStorage.setItem(
        "fftable.layout.s5",
        JSON.stringify({
            v: 1,
            widths: { id: 90 },
            hidden: ["name"],
            state: { pos: 4, search: "ltd", quick: "beta" },
        }),
    );
    const grid = makeGrid("s5", [
        { name: "id", title: "ID" },
        { name: "name", title: "Name", searchable: "like" },
        { name: "qty", title: "Qty", pin: "left" },
    ]);
    grid.init();
    await grid.fetch();
    // drift away from config: hide a column, re-pin the other, type a filter
    grid.toggleColumn("id");
    grid.fields.find((f) => f.name === "qty").pin = "";
    grid.buildCols();
    grid.quick = "gamma";
    grid.params.search = "x";
    grid.params.pos = 8;
    grid.resetState();
    assert.equal(grid.params.pos, 0);
    assert.equal(grid.params.search, "");
    assert.equal(grid.quick, "");
    assert.deepEqual(grid.cols, ["qty", "id", "name"]); // config pin left on qty restored
    assert.equal(grid.fields.find((f) => f.name === "name").visible, true); // un-hidden again
    await grid.fetch();
    assert.deepEqual(grid.rows, ROWS.slice(0, 2)); // unfiltered first page
    // the fetch after the reset re-persists a defaults snapshot: storage keeps
    // mirroring what is on screen
    const saved = JSON.parse(localStorage.getItem("fftable.layout.s5"));
    assert.deepEqual(saved.pins, { qty: "left" });
    assert.equal(saved.state.pos, 0);
    assert.equal(saved.state.quick, "");
});

test("a quick filter is restored only when the quickFilter knob is on", async () => {
    localStorage.clear();
    localStorage.setItem(
        "fftable.layout.s6",
        JSON.stringify({ v: 1, state: { quick: "ltd" } }),
    );
    // init() re-merges the config, so the knob flip must be a fresh grid —
    // exactly what a config change between page loads looks like
    const withoutInput = makeGrid("s6", undefined, false);
    withoutInput.init();
    assert.equal(withoutInput.quick, ""); // not restored: an invisible filter cannot be cleared
    const withInput = makeGrid("s6", undefined, true);
    withInput.init();
    assert.equal(withInput.quick, "ltd"); // normal restore when the input exists
});

test("negative and fractional page positions cannot enter through restore or clamp", async () => {
    localStorage.clear();
    localStorage.setItem(
        "fftable.layout.s7",
        JSON.stringify({ v: 1, state: { pos: 3.7 } }),
    );
    const grid = makeGrid("s7");
    grid.init();
    assert.notEqual(grid.params.pos, 3.7); // non-integer rejected at restore
    grid.params.pos = -5; // hand-edited bookmark value reaches the pipeline
    await grid.fetch();
    assert.equal(grid.params.pos, 0); // clamped to the valid range
    assert.deepEqual(grid.rows, ROWS.slice(0, 2));
});

test("resetState works without a stateKey (memory-only reset)", async () => {
    const grid = makeGrid(undefined);
    grid.init();
    grid.quick = "x";
    grid.resetState();
    assert.equal(grid.quick, "");
});

// --- wire paging: the grid pages by the page size the adapter applied (protocol 2.3) ---

test("a wire grid pages by the adapter's clamped page size, not the requested one", async () => {
    const page = Array.from({ length: 500 }, (_, i) => ({ id: i + 1, name: `Row ${i}`, qty: i }));
    const sent = [];
    globalThis.fetch = async (url, config) => {
        sent.push(JSON.parse(config.body));
        return new Response(
            JSON.stringify({ success: true, data: { subset: page, total: 1200, limit: 500, count: 3 } }),
            { status: 200, headers: { "content-type": "application/json" } },
        );
    };
    try {
        const grid = FFTable({
            fields: [{ name: "id", title: "ID" }, { name: "name", title: "Name" }],
            form: { pk: "id" },
            table: { containerId: "st", url: "/rows", pageSize: 1000, deferLoading: true },
        });
        grid.init();
        await grid.fetch();
        assert.equal(sent[0].size, 1000); // the request carries the app's page size untouched
        assert.equal(grid.state.count, 3); // ceil(1200 / 500): the last 200 rows stay reachable
        assert.equal(grid.lastDisplayedRow, "500"); // the footer counts the rows shown
        grid.params.pos = 1;
        await grid.fetch();
        assert.equal(sent[1].size, 500); // the next request asks for what the adapter applies
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("a progressive wire grid counts its pages by the applied size", async () => {
    const page = Array.from({ length: 500 }, (_, i) => ({ id: i + 1, name: `Row ${i}`, qty: i }));
    const sent = [];
    globalThis.fetch = async (url, config) => {
        sent.push(JSON.parse(config.body));
        return new Response(
            JSON.stringify({ success: true, data: { subset: page, total: 1200, limit: 500, count: 3 } }),
            { status: 200, headers: { "content-type": "application/json" } },
        );
    };
    try {
        const grid = FFTable({
            fields: [{ name: "id", title: "ID" }, { name: "name", title: "Name" }],
            form: { pk: "id" },
            table: { containerId: "st", url: "/rows", pageSize: 1000, progressiveLoad: true, deferLoading: true },
        });
        grid.init();
        await grid.fetch();
        assert.equal(grid.state.count, 3); // not 2: loadMore stops at the page count
        await grid.loadMore();
        assert.equal(sent[1].pos, 1); // floor(500 rows / 500): page 1, not page 0 again
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("a local grid falls back to the default page size when pageSize is below 1", async () => {
    const data = Array.from({ length: 45 }, (_, i) => ({ id: i + 1, name: `Row ${i}` }));
    const realWarn = console.warn;
    const warnings = [];
    console.warn = (msg) => warnings.push(msg);
    try {
        for (const pageSize of [0, -1, NaN]) {
            warnings.length = 0;
            const grid = FFTable({
                fields: [{ name: "id", title: "ID" }, { name: "name", title: "Name" }],
                form: { pk: "id" },
                table: { containerId: "st", data, pageSize },
            });
            grid.init();
            await grid.fetch();
            const said = warnings.filter((w) => String(w).includes("pageSize"));
            assert.equal(grid.rows.length, 30, `pageSize ${pageSize}`); // ceil(45 / 0) is Infinity: the pager never returned
            assert.equal(grid.state.count, 2, `pageSize ${pageSize}`);
            assert.equal(said.length, 1, `pageSize ${pageSize}`); // said out loud
        }
    } finally {
        console.warn = realWarn;
    }
});

// --- wire requests: every column name travels query-prefixed, whatever wrote it ---

test("an initial sort is posted with its query prefix, like a sort made by clicking a header", async () => {
    const sent = [];
    globalThis.fetch = async (url, config) => {
        sent.push(JSON.parse(config.body));
        return new Response(
            JSON.stringify({ success: true, data: { subset: [], total: 0, limit: 30, count: 0 } }),
            { status: 200, headers: { "content-type": "application/json" } },
        );
    };
    try {
        // written either way: by field name, or by its query-prefixed wire name
        for (const col of ["name", "users.name"]) {
            const sort = [{ col, sort: "desc" }];
            const grid = FFTable({
                fields: [
                    { name: "id", title: "ID", queryPrefix: "users" },
                    { name: "name", title: "Name", queryPrefix: "users" },
                ],
                form: { pk: "id" },
                table: { containerId: "st", url: "/grid/users", sort },
            });
            grid.init();
            await grid.fetch();
            assert.deepEqual(sent.at(-1).sort, [{ col: "users.name", sort: "desc" }], col); // an unprefixed name is a 400 from a strict adapter
            assert.deepEqual(grid.sort, [{ col: "name", sort: "desc" }], col); // by its field, so the header shows it
            assert.deepEqual(sent.at(-1).fields, ["users.id", "users.name"]);
            grid.resetState(); // a layout reset re-reads the configured sort
            await grid.fetch();
            assert.deepEqual(sent.at(-1).sort, [{ col: "users.name", sort: "desc" }], col + " after a layout reset");
            assert.deepEqual(sort, [{ col, sort: "desc" }], col); // the caller's configuration is left as written
        }
    } finally {
        globalThis.fetch = realFetch;
    }
});
