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

test("a hand-edited URL names a page only with a non-negative integer", () => {
    const grid = makeGrid();
    grid.init();
    for (const [search, expected] of [
        ["?pos=2", 2],
        ["?pos=1.5", 2], // fractional: not a page
        ["?pos=-1", 2], // negative: not a page
        ["?pos=abc", 2], // not a number
        ["?pos=0", 0], // the first page is a valid bookmark
    ]) {
        dom.reconfigure({ url: "https://fftable.test/" + search });
        globalThis.location = dom.window.location;
        grid.readUrl();
        assert.equal(grid.params.pos, expected, search); // an unusable value leaves the page as it was
    }
    dom.reconfigure({ url: "https://fftable.test/" });
    globalThis.location = dom.window.location;
});

test("bookkeeping the page into the address bar keeps the history state a router left there", () => {
    const grid = makeGrid();
    grid.init();
    history.replaceState({ key: "route-42" }, "", "/?view=orders");
    grid.params.pos = 1;
    grid.writeUrl();
    assert.equal(location.search, "?view=orders&pos=1");
    assert.deepEqual(history.state, { key: "route-42" }); // not nulled by the grid's own bookmark
    history.replaceState(null, "", "/");
});

test("the wire request carries the whole §2 shape: limit, fields, searchable ops, filter entries, trimmed values", async () => {
    const sent = [];
    globalThis.fetch = async (url, config) => {
        sent.push(JSON.parse(config.body));
        return new Response(JSON.stringify({ success: true, data: { subset: [], total: 0 } }), {
            status: 200,
            headers: { "content-type": "application/json" },
        });
    };
    try {
        const grid = FFTable({
            fields: [
                { name: "id", title: "ID" },
                { name: "name", title: "Name", searchable: true, queryPrefix: "u" },
                { name: "note", title: "Note", searchable: "gte", filter: "BETWEEN", queryPrefix: "u" },
                { name: "internal", title: "Internal", hidden: true, filter: { op: "=", facet: true } },
                { name: "virtual", title: "Virtual", virtual: true },
            ],
            form: { pk: "id" },
            table: { containerId: "st", url: "/rows", deferLoading: true, limit: [{ col: "tenant", op: "=", value: 7 }] },
        });
        grid.init();
        grid.params.search = "  azrul  ";
        Object.assign(grid.params.filter.find((e) => e.name === "note"), { value: " 100 ", value2: "500  " });
        await grid.fetch();
        const body = sent[0];
        assert.deepEqual(body.searchable, [{ col: "u.name", op: "LIKE" }, { col: "u.note", op: "gte" }]); // `true` means LIKE (protocol 2.2)
        assert.deepEqual(body.filter, [
            { title: "Note", col: "u.note", name: "note", op: "BETWEEN", value: "100", value2: "500", facet: false }, // a string filter is the op; trimmed on the wire (protocol 2.1)
            { title: "Internal", col: "internal", name: "internal", op: "=", value: "", facet: true },
        ]);
        assert.equal(body.search, "azrul");
        assert.deepEqual(body.limit, [{ col: "tenant", op: "=", value: 7 }]);
        assert.deepEqual(body.fields, ["id", "u.name", "u.note", "internal"]); // hidden stays, virtual goes
        assert.deepEqual([body.pos, body.size, body.sort], [0, 30, []]);
        assert.equal(grid.params.filter[0].value, " 100 "); // what the person typed stays on screen
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("a slow response never overwrites a newer one, and loading clears with the newest", async () => {
    const pending = [];
    globalThis.fetch = (url, config) => new Promise((r) => pending.push({ pos: JSON.parse(config.body).pos, r }));
    try {
        const grid = FFTable({ fields: [{ name: "id" }], form: { pk: "id" }, table: { containerId: "st", url: "/rows", deferLoading: true } });
        grid.init();
        const first = grid.fetch(); // page 0, slow
        grid.params.pos = 1;
        const second = grid.fetch(); // page 1, fast
        const answer = (pos) =>
            new Response(JSON.stringify({ success: true, data: { subset: [{ id: pos }], total: 60 } }), {
                status: 200,
                headers: { "content-type": "application/json" },
            });
        pending[1].r(answer(1));
        await second;
        pending[0].r(answer(0));
        await first;
        assert.deepEqual(grid.rows.map((r) => r.id), [1]); // the newest request won
        assert.equal(grid.state.pos, 1);
        assert.equal(grid.meta.loading, false);
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("a failed load shows its error without spinning and retry recovers; an answer outside the envelope is an empty table", async () => {
    let reply = () => new Response("boom", { status: 500, statusText: "boom" });
    globalThis.fetch = async () => reply();
    try {
        const grid = FFTable({ fields: [{ name: "id" }], form: { pk: "id" }, table: { containerId: "st", url: "/rows", deferLoading: true } });
        grid.init();
        grid.rows = [{ id: 9 }];
        await grid.fetch();
        assert.equal(grid.meta.error?.message, "500 - boom"); // said out loud…
        assert.equal(grid.meta.loading, false); // …and not left spinning
        assert.deepEqual(grid.rows, [{ id: 9 }]); // the rows shown before stay
        reply = () =>
            new Response(JSON.stringify({ success: true, data: { subset: [{ id: 1 }], total: 1 } }), { status: 200, headers: { "content-type": "application/json" } });
        grid.retry();
        await grid.fetch();
        assert.equal(grid.meta.error, null);
        assert.deepEqual(grid.rows.map((r) => r.id), [1]);
        reply = () => new Response(JSON.stringify({ success: true, subset: [{ id: 2 }] }), { status: 200, headers: { "content-type": "application/json" } });
        await grid.fetch();
        assert.deepEqual(grid.rows, []); // a top-level subset is not the envelope (protocol 2.3): empty, no error
        assert.equal(grid.meta.error, null);
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("table.onInit runs once before any data, table.onFetched after every load with the position already adopted", async () => {
    const order = [];
    globalThis.fetch = async () =>
        new Response(JSON.stringify({ success: true, data: { subset: [{ id: 1 }], total: 90, pos: 2 } }), { status: 200, headers: { "content-type": "application/json" } });
    try {
        const grid = FFTable({
            fields: [{ name: "id" }],
            form: { pk: "id" },
            table: {
                containerId: "st",
                url: "/rows",
                deferLoading: true,
                onInit: () => order.push(`init rows=${grid.rows.length}`),
                onFetched: (params) => order.push(`fetched pos=${params.pos} rows=${grid.rows.length}`),
            },
        });
        grid.init();
        await grid.fetch();
        grid.params.pos = 1;
        await grid.fetch();
        assert.deepEqual(order, ["init rows=0", "fetched pos=2 rows=1", "fetched pos=2 rows=1"]); // the server's clamped page, once it is on screen
    } finally {
        globalThis.fetch = realFetch;
    }
});

// --- wire paging: the grid pages by the page size the adapter applied (protocol 2.3) ---

test("a progressive grid appends only on loadMore: any other fetch starts over from the first page", async () => {
    const sent = [];
    globalThis.fetch = async (url, config) => {
        const pos = JSON.parse(config.body).pos;
        sent.push(pos);
        const subset = pos === 0 ? [{ id: 1 }, { id: 2 }] : [{ id: 3 }, { id: 4 }];
        return new Response(JSON.stringify({ success: true, data: { subset, total: 4 } }), {
            status: 200,
            headers: { "content-type": "application/json" },
        });
    };
    try {
        const grid = FFTable({
            fields: [{ name: "id", title: "ID" }],
            form: { pk: "id" },
            table: { containerId: "st", url: "/rows", pageSize: 2, progressiveLoad: true, deferLoading: true },
        });
        grid.init();
        await grid.fetch();
        await grid.loadMore();
        assert.deepEqual(grid.rows.map((r) => r.id), [1, 2, 3, 4]);
        await grid.fetch(); // the refetch after a commit or a discard
        assert.deepEqual(sent, [0, 1, 0]); // not page 1 again, appended to itself
        assert.deepEqual(grid.rows.map((r) => r.id), [1, 2]);
    } finally {
        globalThis.fetch = realFetch;
    }
});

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

test("a local grid falls back to the default page size when pageSize is not a positive integer", async () => {
    const data = Array.from({ length: 45 }, (_, i) => ({ id: i + 1, name: `Row ${i}` }));
    const realWarn = console.warn;
    const warnings = [];
    console.warn = (msg) => warnings.push(msg);
    try {
        for (const pageSize of [0, -1, NaN, 1.5, Infinity]) {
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
