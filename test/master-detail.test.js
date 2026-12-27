import { test } from "node:test";
import assert from "node:assert/strict";
import { FFTable } from "../src/js/fftable.js";

// Characterization of the master-detail wiring (merge-base eventHandler):
// the master broadcasts "table-event"; the detail maps the selected row to
// wire limit conditions through onMasterChange and reloads.

const detail = () => {
    const c = FFTable({ fields: [{ name: "id" }, { name: "user_id" }] });
    c.table.id = "orders";
    c.table.masterId = "users";
    c.fetchCalls = 0;
    c.fetch = function () {
        this.fetchCalls += 1;
    };
    return c;
};

test("master select: limit comes from onMasterChange(row) and the detail reloads", () => {
    const c = detail();
    c.table.onMasterChange = (row) => [{ col: "user_id", op: "=", value: row.id }];
    c.eventHandler({ table: "users", event: "select", data: { id: 7, name: "User 07" } });
    assert.deepEqual(c.params.limit, [{ col: "user_id", op: "=", value: 7 }]);
    assert.equal(c.fetchCalls, 1);
});

test("a master change reloads the detail from its first page, wherever the previous one was paged", () => {
    const c = detail();
    c.params.pos = 2; // the user paged into the previous master's rows
    c.table.onMasterChange = (row) => [{ col: "user_id", op: "=", value: row.id }];
    c.eventHandler({ table: "users", event: "select", data: { id: 7, name: "User 07" } });
    assert.equal(c.params.pos, 0);
    assert.equal(c.fetchCalls, 1);
});

test("master deselect: limit resets to the standing table.limit and reloads", () => {
    const c = detail();
    const standing = [{ col: "tenant_id", op: "=", value: 1 }];
    c.table.limit = standing;
    c.table.onMasterChange = () => [{ col: "user_id", op: "=", value: 7 }];
    c.params.limit = [{ col: "user_id", op: "=", value: 7 }];
    c.eventHandler({ table: "users", event: "deselect" });
    assert.equal(c.params.limit, standing); // same reference, merge-base behavior
    assert.equal(c.fetchCalls, 1);
});

test("events from neither the master nor this table are ignored", () => {
    const c = detail();
    c.params.limit = []; // init() would copy table.limit; no DOM in unit tests
    c.table.onMasterChange = () => [{ col: "user_id", op: "=", value: 1 }];
    c.eventHandler({ table: "other", event: "select", data: { id: 1 } });
    assert.deepEqual(c.params.limit, []);
    assert.equal(c.fetchCalls, 0);
});

test("a non-function onMasterChange is guarded (no throw, no reload)", () => {
    const c = detail();
    c.params.limit = [];
    c.table.onMasterChange = "not a function";
    assert.doesNotThrow(() => c.eventHandler({ table: "users", event: "select", data: { id: 2 } }));
    assert.deepEqual(c.params.limit, []);
    assert.equal(c.fetchCalls, 0);
});

test("own-table events route to the per-table eventHandler hook", () => {
    const c = detail();
    c.table.masterId = ""; // this table is a master itself
    const seen = [];
    c.table.eventHandler = (event, data) => seen.push([event, data]);
    c.eventHandler({ table: "orders", event: "select", data: { id: 5 } });
    assert.deepEqual(seen, [["select", { id: 5 }]]);
    assert.equal(c.fetchCalls, 0);
});

test("rowClasses: base by selection, rowClass result appended once", () => {
    const c = FFTable({});
    c.state.rowState = [{ selected: false }, { selected: true }];
    c.table.rowClass = "";
    assert.equal(c.rowClasses(0, {}), "bg-white border-ff-border");
    assert.equal(c.rowClasses(1, {}), "bg-ff-accent-soft border-table-selected");

    c.table.rowClass = (idx) => (idx === 0 ? "bg-red-50" : "");
    assert.equal(c.rowClasses(0, {}), "border-ff-border bg-red-50"); // rowClass background wins over bg-white
    assert.equal(c.rowClasses(1, {}), "bg-ff-accent-soft border-table-selected");

    c.table.rowClass = undefined; // no rowClass at all
    assert.equal(c.rowClasses(0, {}), "bg-white border-ff-border");

    c.table.rowClass = "italic"; // static string applies as-is, wins over bg-white
    assert.equal(c.rowClasses(0, {}), "border-ff-border italic");
    assert.equal(c.rowClasses(1, {}), "bg-ff-accent-soft border-table-selected italic");
});

test("fprop caches a field map on first use and resolves fields", () => {
    // settings.fields is merged into the component by init(); unit tests have
    // no DOM, so mirror the post-init state directly.
    const c = FFTable({});
    c.fields = [{ name: "id" }, { name: "user_id", title: "User" }];
    assert.equal(c.fprop("user_id")?.title, "User");
    assert.equal(c.fprop("missing"), undefined);
    assert.ok(c.fieldByName instanceof Map);
    assert.equal(c.fprop("user_id"), c.fields[1]); // same object reference
    c.fields[1].title = "UserID"; // in-place mutation stays visible (shared refs)
    assert.equal(c.fprop("user_id")?.title, "UserID");
});
