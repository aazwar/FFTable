import { test, after } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { readFile } from "node:fs/promises";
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
globalThis.csrfToken = "test-token";
dom.window.HTMLElement.prototype.scroll = () => {};
document.body.appendChild(Object.assign(document.createElement("div"), { id: "fac" }));

after(() => dom.window.close());

const realFetch = globalThis.fetch;

const ROWS = [
    { id: 1, status: "active", region: "east", total: 100 },
    { id: 2, status: "trial", region: "east", total: 200 },
    { id: 3, status: "active", region: "west", total: 300 },
    { id: 4, status: "suspended", region: "west", total: 400 },
    { id: 5, status: "active", region: "east", total: 500 },
    { id: 6, status: "trial", region: "north", total: 600 },
];

function makeGrid(extra = {}) {
    const grid = FFTable({
        fields: [
            { name: "status", title: "Status", filter: { facet: true } },
            { name: "region", title: "Region", filter: { facet: true } },
            { name: "total", title: "Total", type: "number" },
        ],
        form: { pk: "id" },
        table: { containerId: "fac", data: ROWS, pageSize: 10, ...extra },
    });
    return grid;
}

test("local facet filters the full dataset through an IN entry and resets paging", async () => {
    const grid = makeGrid({ pageSize: 2 });
    grid.init();
    await grid.fetch();
    assert.equal(grid.rows.length, 2); // first page
    grid.setFacet("status", ["active", "trial"]);
    await grid.fetch();
    // the match set spans the whole dataset (5 of 6); the displayed rows are
    // still a page slice of it
    assert.equal(grid.state.total, 5);
    assert.equal(grid.rows.length, 2); // pageSize 2
    assert.ok(grid.rows.every((r) => r.status !== "suspended"));
    const entry = grid.params.filter.find((e) => e.name === "status");
    assert.equal(entry.op, "IN");
    assert.equal(entry.value, "active|trial");
    assert.deepEqual(grid.params.pos, 0);
});

test("an empty facet selection is inactive", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    grid.setFacet("status", []);
    const entry = grid.params.filter.find((e) => e.name === "status");
    assert.equal(entry.value, ""); // protocol 2.1: empty value = skipped by the adapter
    assert.equal(grid.rows.length, ROWS.length);
});

test("clearing a facet through setFacet re-applies the filter in both modes", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    grid.setFacet("status", ["active"]);
    assert.equal(grid.rows.length, 3);
    grid.setFacet("status", []); // the panel's Clear button
    assert.equal(grid.rows.length, ROWS.length);
    assert.deepEqual(grid.params.pos, 0);

    globalThis.fetch = async () =>
        new Response(JSON.stringify({ success: true, data: { subset: ROWS.slice(0, 3), total: ROWS.length } }), {
            status: 200,
            headers: { "content-type": "application/json" },
        });
    try {
        const wireGrid = makeGrid({ data: undefined, url: "/rows", deferLoading: true });
        wireGrid.init();
        await wireGrid.fetch();
        wireGrid.setFacet("status", ["active"]);
        assert.deepEqual(wireGrid.rows.map((r) => r.id), [1, 3]);
        wireGrid.setFacet("status", []);
        assert.equal(wireGrid.rows.length, 3); // un-narrowed without a round trip
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("resetState clears wire facets too", async () => {
    globalThis.fetch = async () =>
        new Response(JSON.stringify({ success: true, data: { subset: ROWS.slice(0, 3), total: ROWS.length } }), {
            status: 200,
            headers: { "content-type": "application/json" },
        });
    try {
        const wireGrid = makeGrid({ data: undefined, url: "/rows", deferLoading: true });
        wireGrid.init();
        await wireGrid.fetch();
        wireGrid.setFacet("status", ["active"]);
        wireGrid.resetState();
        await wireGrid.fetch(); // resetState's own refetch is not returned; this one settles the same state
        assert.deepEqual(wireGrid.facets, {});
        assert.equal(wireGrid.rows.length, 3);
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("facetValues counts are self-excluding", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    grid.setFacet("region", ["east"]); // another facet column narrows the universe
    const statusFacet = grid.facetValues("status");
    // universe: the 3 east rows only — active 2, trial 1, suspended absent
    assert.deepEqual(
        statusFacet.map((o) => [o.value, o.count]),
        [
            ["active", 2],
            ["trial", 1],
        ],
    );
    // and region's own counts still see the full universe (self-excluded)
    const regionFacet = grid.facetValues("region");
    assert.equal(regionFacet.find((o) => o.value === "west").count, 2);
});

test("two facet columns AND together", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    grid.setFacet("status", ["active"]);
    grid.setFacet("region", ["east"]);
    await grid.fetch();
    assert.deepEqual(
        grid.rows.map((r) => r.id),
        [1, 5],
    );
});

test("wire facets narrow the loaded page without a refetch and never reach the wire", async () => {
    let calls = 0;
    globalThis.fetch = async () => {
        calls++;
        return new Response(
            JSON.stringify({
                success: true,
                data: { subset: ROWS.slice(0, 3), total: ROWS.length },
            }),
            { status: 200, headers: { "content-type": "application/json" } },
        );
    };
    try {
        const grid = makeGrid({ data: undefined, url: "/rows", deferLoading: true, pageSize: 3 });
        grid.init();
        await grid.fetch();
        const entry = grid.params.filter.find((e) => e.name === "status");
        grid.setFacet("status", ["active"]);
        grid.applyQuickFilter(); // the facet input handler's re-apply path
        // the checked values live only in this.facets: the panel entry stays
        // empty, so the server's own (protocol-inactive) entry never carries them
        assert.equal(entry.value, "");
        assert.equal(grid.facets.status.length, 1);
        assert.equal(calls, 1); // no new round trip
        assert.deepEqual(
            grid.rows.map((r) => r.id),
            [1, 3],
        ); // page-local narrowing
        assert.ok(grid.facetActiveCount() === 1);
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("wire facets persist and restore under stateKey", async () => {
    const KEY = "facets.k";
    localStorage.setItem(
        "fftable.layout." + KEY,
        JSON.stringify({
            v: 1,
            widths: {},
            hidden: [],
            pins: {},
            state: { pos: 0, search: "", quick: "", filter: [], facets: { status: ["active"] } },
        }),
    );
    try {
        globalThis.fetch = async () =>
            new Response(JSON.stringify({ success: true, data: { subset: ROWS.slice(0, 3), total: 3 } }), {
                status: 200,
                headers: { "content-type": "application/json" },
            });
        const grid = makeGrid({ data: undefined, url: "/rows", deferLoading: true, stateKey: KEY });
        grid.init();
        await grid.fetch();
        assert.deepEqual(grid.facets.status, ["active"]);
        grid.setFacet("status", ["trial"]);
        grid.saveLayout();
        const saved = JSON.parse(localStorage.getItem("fftable.layout." + KEY));
        assert.deepEqual(saved.state.facets.status, ["trial"]);
        } finally {
            globalThis.fetch = realFetch;
            localStorage.removeItem("fftable.layout." + KEY);
        }
});

test("local facet selection survives a save/restore cycle as an IN entry", async () => {
    const KEY = "facets.k2";
    const grid = makeGrid({ stateKey: KEY });
    grid.init();
    await grid.fetch();
    grid.setFacet("status", ["trial"]);
    grid.saveLayout();
    const grid2 = makeGrid({ stateKey: KEY });
    grid2.init();
    await grid2.fetch();
    const entry = grid2.params.filter.find((e) => e.name === "status");
    assert.equal(entry.op, "IN"); // restored as IN, not the config default LIKE
    assert.equal(entry.value, "trial");
    assert.equal(grid2.rows.length, 2);
    localStorage.removeItem("fftable.layout." + KEY);
});

test("blank facet values are labeled and bookmarks restore op IN", async () => {
    const tpl = await readFile(new URL("../src/templates/table.html", import.meta.url), "utf8");
    const src = await readFile(new URL("../src/js/fftable.js", import.meta.url), "utf8");
    // blank values are labeled through the CSP-safe facetLabel() helper
    assert.match(tpl, /x-text="facetLabel\(opt\)"/, "blank facet values must be labeled, not unnamed");
    assert.match(src, /facet_blank/, "the blank label rides the facetLabel() helper");
    assert.match(src, /filter\?\.facet && filter\.value !== ""\) filter\.op = "IN"/, "bookmarked facets must restore op IN");
});

test("clearFilter wipes facets in both modes", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    grid.setFacet("status", ["active"]);
    grid.clearFilter();
    await grid.fetch();
    assert.equal(grid.params.filter.find((e) => e.name === "status").value, "");
    assert.equal(grid.rows.length, ROWS.length);

    globalThis.fetch = async () =>
        new Response(JSON.stringify({ success: true, data: { subset: ROWS.slice(0, 3), total: 3 } }), {
            status: 200,
            headers: { "content-type": "application/json" },
        });
    try {
        const wireGrid = makeGrid({ data: undefined, url: "/rows", deferLoading: true });
        wireGrid.init();
        await wireGrid.fetch();
        wireGrid.setFacet("status", ["active"]);
        wireGrid.clearFilter();
        await wireGrid.fetch();
        assert.deepEqual(wireGrid.facets, {});
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("a facet value containing a pipe is never offered as an option", async () => {
    // the selection serializes as a pipe-joined IN list, so this value could not round-trip
    const grid = makeGrid({ data: [...ROWS, { id: 7, status: "active|trial", region: "east", total: 700 }] });
    grid.init();
    await grid.fetch();
    assert.deepEqual(
        grid.facetValues("status").map((o) => o.value),
        ["active", "suspended", "trial"],
    );
    grid.toggleFacet("status", "active");
    await grid.fetch();
    assert.deepEqual(
        grid.rows.map((r) => r.id),
        [1, 3, 5],
    ); // "active|trial" is another value, not two
});

test('the "(blank)" facet box selects null and empty values, alone or beside other values', async () => {
    const grid = makeGrid({
        data: [...ROWS, { id: 7, status: "active", region: null, total: 700 }, { id: 8, status: "trial", region: "", total: 800 }],
    });
    grid.init();
    await grid.fetch();
    // null and "" share the one bucket the checkbox lists
    assert.deepEqual(
        grid.facetValues("region").map((o) => o.value),
        ["", "east", "north", "west"],
    );
    grid.toggleFacet("region", "");
    await grid.fetch();
    assert.deepEqual(grid.rows.map((r) => r.id), [7, 8]);
    assert.deepEqual(grid.facetState("region"), [""]); // the box stays checked
    grid.toggleFacet("region", "east");
    await grid.fetch();
    assert.deepEqual(grid.rows.map((r) => r.id), [1, 2, 5, 7, 8]);
});

test("clearFilter unchecks the (blank) box as well", async () => {
    const grid = makeGrid({ data: [...ROWS, { id: 7, status: "active", region: null, total: 700 }] });
    grid.init();
    await grid.fetch();
    grid.setFacet("region", [""]);
    await grid.fetch();
    assert.deepEqual(grid.rows.map((r) => r.id), [7]);
    grid.clearFilter();
    await grid.fetch();
    assert.deepEqual(grid.facetState("region"), []);
    assert.equal(grid.rows.length, 7);
});

test("a (blank)-only facet selection survives a save/restore cycle", async () => {
    const KEY = "facets.blank";
    const data = [...ROWS, { id: 7, status: "active", region: null, total: 700 }];
    const grid = makeGrid({ stateKey: KEY, data });
    grid.init();
    await grid.fetch();
    grid.setFacet("region", [""]);
    grid.saveLayout();
    const grid2 = makeGrid({ stateKey: KEY, data });
    grid2.init();
    await grid2.fetch();
    assert.deepEqual(grid2.facetState("region"), [""]);
    assert.deepEqual(grid2.rows.map((r) => r.id), [7]);
    localStorage.removeItem("fftable.layout." + KEY);
});

test("wire grids narrow the loaded page by the (blank) box too", async () => {
    globalThis.fetch = async () =>
        new Response(
            JSON.stringify({ success: true, data: { subset: [ROWS[0], ROWS[2], { id: 7, status: "active", region: null, total: 700 }], total: 3 } }),
            { status: 200, headers: { "content-type": "application/json" } },
        );
    try {
        const grid = makeGrid({ data: undefined, url: "/rows", deferLoading: true });
        grid.init();
        await grid.fetch();
        grid.toggleFacet("region", "");
        assert.deepEqual(grid.rows.map((r) => r.id), [7]);
        grid.toggleFacet("region", "west");
        assert.deepEqual(grid.rows.map((r) => r.id), [3, 7]);
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("facet entries carry the options label when the field defines options", async () => {
    // makeGrid's extra only merges into table — labeled fields need their own grid
    const grid = FFTable({
        fields: [
            { name: "status", title: "Status", type: "select", options: "Active#active|Trial#trial|Suspended#suspended", filter: { facet: true } },
            { name: "region", title: "Region", filter: { facet: true } },
            { name: "total", title: "Total", type: "number" },
        ],
        form: { pk: "id" },
        table: { containerId: "fac", data: ROWS, deferLoading: true },
    });
    grid.init();
    await grid.fetch();
    const facets = grid.facetValues("status");
    assert.deepEqual(facets.map((f) => f.value), ["active", "suspended", "trial"]);
    assert.deepEqual(
        facets.map((f) => f.label),
        ["Active", "Suspended", "Trial"],
        "facet entries must resolve the Label#value labels for the panel",
    );
    // a field without options keeps the raw value as its label
    assert.deepEqual(grid.facetValues("region").map((f) => f.label ?? f.value), ["east", "north", "west"]);
});
