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
globalThis.CustomEvent = dom.window.CustomEvent;
globalThis.csrfToken = "test-token"; // fetchData refuses to send without one
dom.window.HTMLElement.prototype.scroll = () => {};
// openDialog calls showModal(); jsdom has no dialog implementation
dom.window.HTMLDialogElement.prototype.showModal = () => {};
dom.window.HTMLDialogElement.prototype.close = () => {};
document.body.appendChild(Object.assign(document.createElement("div"), { id: "tree" }));

after(() => dom.window.close());

// cat > kitten > whiskers: a three-level chain, plus an orphan and two roots.
// Flat indices: 0 Cat, 1 Kitten, 2 Whiskers, 3 Dog, 4 Orphan, 5 Second kitten.
const ROWS = [
    { id: 1, name: "Cat", parent_id: null },
    { id: 2, name: "Kitten", parent_id: 1 },
    { id: 3, name: "Whiskers", parent_id: 2 },
    { id: 4, name: "Dog", parent_id: null },
    { id: 5, name: "Orphan", parent_id: 99 }, // parent not in the data → root
    { id: 6, name: "Second kitten", parent_id: 1 },
];

const realFetch = globalThis.fetch;

function makeGrid(extra = {}) {
    const grid = FFTable({
        fields: [
            { name: "name", title: "Name" },
            { name: "parent_id", title: "Parent", type: "number" },
        ],
        form: { pk: "id" },
        table: { containerId: "tree", data: ROWS, pageSize: 10, parentKey: "parent_id", ...extra },
    });
    return grid;
}

test("tree entries render depth-first with correct depths", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    // default: every node collapsed → roots only, first-appearance order
    assert.deepEqual(
        grid.rowGroups.map((e) => e.rows[0].row.name),
        ["Cat", "Dog", "Orphan"],
    );
    grid.expandedNodes.add("1"); // Cat open
    grid.expandedNodes.add("2"); // Kitten open
    assert.deepEqual(
        grid.rowGroups.map((e) => e.rows[0].row.name),
        ["Cat", "Kitten", "Whiskers", "Second kitten", "Dog", "Orphan"],
    );
    assert.deepEqual(
        grid.rowGroups.map((e) => e.depth),
        [0, 1, 2, 1, 0, 0],
    );
});

test("collapsing a parent hides the whole subtree from render but not from rows", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    grid.expandedNodes.add("1").add("2");
    assert.equal(grid.rowGroups.length, 6);
    grid.expandedNodes.delete("1"); // collapse Cat
    assert.equal(grid.rowGroups.length, 3);
    assert.equal(grid.rows.length, 6); // flat rows untouched
});

test("isRowHidden is true for any descendant of a collapsed node", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    grid.expandedNodes.add("1"); // Kitten renders, Whiskers too
    grid.expandedNodes.delete("2"); // collapse Kitten
    assert.equal(grid.isRowHidden(1), false); // Kitten itself renders
    assert.equal(grid.isRowHidden(2), true); // Whiskers under collapsed Kitten
    assert.equal(grid.isRowHidden(3), false); // Dog unrelated
});

test("arrows skip subtree rows hidden by a collapsed ancestor", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    grid.expandedNodes.add("1").add("2");
    grid.state.cursorIndex = 0;
    grid.handleKeyboardShortcut({ code: "ArrowDown", shiftKey: false, prevented: false, preventDefault() {} });
    assert.equal(grid.state.cursorIndex, 1); // Kitten
    grid.handleKeyboardShortcut({ code: "ArrowDown", shiftKey: false, prevented: false, preventDefault() {} });
    assert.equal(grid.state.cursorIndex, 2); // Whiskers
    grid.expandedNodes.delete("2"); // collapse mid-chain
    grid.state.cursorIndex = 1;
    grid.handleKeyboardShortcut({ code: "ArrowDown", shiftKey: false, prevented: false, preventDefault() {} });
    assert.equal(grid.state.cursorIndex, 3); // skips hidden Whiskers, lands on Dog
});

test("wire-mode first expansion fetches children with an = filter and merges them", async () => {
    let sent = null;
    globalThis.fetch = async (url, config) => {
        sent = { url, body: JSON.parse(config.body) };
        return new Response(
            JSON.stringify({ success: true, data: { subset: [{ id: 7, name: "Fetched child", parent_id: 4 }], total: 1 } }),
            { status: 200, headers: { "content-type": "application/json" } },
        );
    };
    try {
        const grid = makeGrid({ data: undefined, url: "/rows", deferLoading: true });
        grid.init();
        await grid.toggleNode(4);
        assert.ok(sent, "a wire request was made");
        const filterEntry = sent.body.filter.find((e) => e.col === "parent_id");
        assert.equal(filterEntry.op, "=");
        assert.equal(filterEntry.value, 4);
        assert.equal(sent.body.pos, 0);
        assert.ok(grid.rows.some((r) => r.id === 7)); // merged into the flat rows
        assert.ok(grid.childrenLoaded.has("4"));
        assert.ok(grid.expandedNodes.has("4"));
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("local grids toggle without any wire request", async () => {
    let called = false;
    globalThis.fetch = async () => {
        called = true;
        return new Response("{}", { status: 200 });
    };
    try {
        const grid = makeGrid();
        grid.init();
        await grid.fetch();
        grid.toggleNode(1);
        assert.equal(called, false);
        assert.ok(grid.expandedNodes.has("1"));
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("parentKey wins over groupBy", async () => {
    const grid = makeGrid({ groupBy: "name" });
    grid.init();
    await grid.fetch();
    // tree entries are singletons; grouping would produce multi-row blocks
    assert.ok(grid.rowGroups.every((e) => e.rows.length === 1));
});

test("children fetch asks for the clamp size, not the page size", async () => {
    let sent = null;
    globalThis.fetch = async (url, config) => {
        sent = JSON.parse(config.body);
        return new Response(
            JSON.stringify({ success: true, data: { subset: [], total: 0 } }),
            { status: 200, headers: { "content-type": "application/json" } },
        );
    };
    try {
        const grid = makeGrid({ data: undefined, url: "/rows", deferLoading: true, pageSize: 30 });
        grid.init();
        await grid.toggleNode(4);
        assert.equal(sent.size, 500); // 30 would silently truncate a 40-child node
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("a node the adapter's clamp cut short is announced, not silently shortened", async () => {
    const warnings = [];
    const realWarn = console.warn;
    console.warn = (...args) => warnings.push(args.join(" "));
    globalThis.fetch = async (url, config) => {
        const children = JSON.parse(config.body).filter.some((e) => e.op === "=" && e.col === "parent_id");
        const data = children ? { subset: [{ id: 41, name: "Pup", parent_id: 4 }], total: 2 } : { subset: [ROWS[0], ROWS[3]], total: 2 };
        return new Response(JSON.stringify({ success: true, data }), {
            status: 200,
            headers: { "content-type": "application/json" },
        });
    };
    try {
        const grid = makeGrid({ data: undefined, url: "/rows", deferLoading: true });
        grid.init();
        await grid.fetch();
        await grid.toggleNode(4);
        assert.equal(grid.rows.length, 3); // Dog's one returned child is merged
        assert.deepEqual(warnings, ['FFTable: node "4" has 2 children; 1 arrived (adapters clamp a page to 500 rows).']);
    } finally {
        globalThis.fetch = realFetch;
        console.warn = realWarn;
    }
});

test("a failed children fetch surfaces an error and stays retryable", async () => {
    globalThis.csrfToken = "test-token";
    globalThis.fetch = async () => new Response("boom", { status: 500, statusText: "boom" });
    try {
        const grid = makeGrid({ data: undefined, url: "/rows", deferLoading: true });
        grid.init();
        const dialogs = document.querySelectorAll("dialog").length;
        await grid.toggleNode(4);
        // popupError ran: the failure is visible as an error dialog, not a swallowed rejection
        assert.ok(document.querySelectorAll("dialog").length > dialogs);
        assert.equal(grid.childrenLoaded.has("4"), false); // retry stays possible
        document.querySelectorAll("dialog").forEach((d) => d.remove());
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("lazy children join the unfiltered rows through the pipeline, once, and never land on another page", async () => {
    let release = null;
    const envelope = (data) =>
        new Response(JSON.stringify({ success: true, data }), { status: 200, headers: { "content-type": "application/json" } });
    globalThis.fetch = async (url, config) => {
        const body = JSON.parse(config.body);
        if (body.oper) return envelope(body.data);
        if (body.filter?.some((e) => e.op === "=" && e.col === "parent_id")) {
            return new Promise((r) => (release = () => r(envelope({ subset: [{ id: 41, name: "Pup", parent_id: 4 }], total: 1 }))));
        }
        return envelope({ subset: [ROWS[0], ROWS[3]], total: 2 });
    };
    try {
        const grid = makeGrid({ data: undefined, url: "/rows", deferLoading: true, transactional: true });
        grid.init();
        await grid.fetch();
        grid.data = { name: "Delta", parent_id: "" };
        grid.form.oper = "add";
        await grid.validate(); // staged: on screen once
        grid.quick = "up";
        const expanding = grid.toggleNode(4);
        release();
        await expanding;
        assert.deepEqual(grid.rows.map((r) => r.name), ["Delta", "Cat", "Dog", "Pup"]); // the child passed the filter, the staged add is not repeated
        grid.quick = "";
        grid.applyQuickFilter(); // a repaint rebuilds from the unfiltered rows: the loaded child is part of them
        assert.deepEqual(grid.rows.map((r) => r.name), ["Cat", "Dog", "Pup", "Delta"]);

        // a page change while the children are in flight: they belonged to a node that left
        const late = makeGrid({ data: undefined, url: "/rows", deferLoading: true });
        late.init();
        await late.fetch();
        const stale = late.toggleNode(4);
        await late.fetch();
        release();
        await stale;
        assert.deepEqual(late.rows.map((r) => r.name), ["Cat", "Dog"]);
        assert.equal(late.childrenLoaded.has("4"), false); // a later expand asks again
    } finally {
        globalThis.fetch = realFetch;
    }
});

test("rows in a parent cycle are never rendered and never trap the cursor", async () => {
    const grid = makeGrid({
        data: [
            { id: 1, name: "A", parent_id: 2 },
            { id: 2, name: "B", parent_id: 1 },
            { id: 3, name: "Root", parent_id: null },
        ],
    });
    grid.init();
    await grid.fetch();
    assert.deepEqual(grid.rowGroups.map((e) => e.rows[0].row.name), ["Root"]); // the cycle has no root
    grid.expandedNodes.add("1");
    grid.expandedNodes.add("2");
    assert.equal(grid.isRowHidden(0), true); // hidden to the cursor even with both "expanded" — this used to loop forever
    assert.equal(grid.isRowHidden(2), false);
    grid.handleKeyboardShortcut({ code: "End", preventDefault() {} });
    assert.equal(grid.state.cursorIndex, 2); // End lands on the last rendered row
});

test("isBranch knows local children and goes optimistic in wire mode", async () => {
    const grid = makeGrid();
    grid.init();
    await grid.fetch();
    assert.equal(grid.isBranch(grid.rows[0]), true); // Cat has children
    assert.equal(grid.isBranch(grid.rows[3]), false); // Dog is a leaf

    let wireCalled = false;
    globalThis.fetch = async () => {
        wireCalled = true;
        return new Response(JSON.stringify({ success: true, data: { subset: [], total: 0 } }), {
            status: 200,
            headers: { "content-type": "application/json" },
        });
    };
    try {
        const wireGrid = makeGrid({ data: undefined, url: "/rows", deferLoading: true });
        wireGrid.init();
        wireGrid.rows = [{ id: 4, name: "Dog", parent_id: null }];
        // before load: optimistic branch
        assert.equal(wireGrid.isBranch(wireGrid.rows[0]), true);
        await wireGrid.toggleNode(4);
        assert.equal(wireCalled, true);
        // loaded; server said no children → no longer a branch
        assert.equal(wireGrid.isBranch(wireGrid.rows[0]), false);
    } finally {
        globalThis.fetch = realFetch;
    }
});

after(() => {
    globalThis.fetch = realFetch;
});
