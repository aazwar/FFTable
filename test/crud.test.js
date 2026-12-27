import { test, after } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { FFTable } from "../src/js/fftable.js";

// The non-transactional CRUD path: validate() posts one §4 op and lands the
// answer on screen itself (the staged path lives in transactions.test.js).
const dom = new JSDOM("<!doctype html><html><body><div id='crud'></div></body></html>", {
    url: "https://fftable.test/",
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, "navigator", { configurable: true, value: dom.window.navigator });
globalThis.history = dom.window.history;
globalThis.location = dom.window.location;
globalThis.localStorage = dom.window.localStorage;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.CustomEvent = dom.window.CustomEvent;
globalThis.csrfToken = "test-token";
dom.window.Element.prototype.scroll = () => {};
// the form opens a <dialog>; jsdom has no implementation
dom.window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
};
dom.window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
};
after(() => dom.window.close());

const ROWS = [
    { id: 1, name: "Alpha", since: null, until: "2026-05-06 07:08:00" },
    { id: 2, name: "Beta", since: "2024-02-29", until: "" },
];
const envelope = (data) =>
    new Response(JSON.stringify({ success: true, data }), { headers: { "Content-Type": "application/json" } });
const posts = [];
// the §4 echo: add/edit answer with the stored row, del with a bare success
globalThis.fetch = async (url, config) => {
    const body = JSON.parse(config.body);
    posts.push(body);
    return envelope(body.oper ? (body.oper === "del" ? true : body.data) : { subset: ROWS, total: ROWS.length });
};

function makeGrid(rows = ROWS) {
    const grid = FFTable({
        fields: [
            { name: "id" },
            { name: "name" },
            { name: "since", type: "date" },
            { name: "until", type: "datetime-local" },
        ],
        form: { pk: "id", url: "/form" },
        table: { containerId: "crud", url: "/rows", deferLoading: true, data: undefined },
    });
    grid.formModal = document.createElement("dialog"); // normally looked up by afterConstruct
    grid.init();
    grid._rawRows = [...rows]; // the page as fetch() would have stored it (copies: writes mutate these)
    grid.rows = [...rows];
    grid.state.total = rows.length;
    grid.syncRowState();
    return grid;
}
const select = (grid, idx) => {
    grid.state.rowState.forEach((r, i) => (r.selected = i === idx));
    grid.data = { ...grid.rows[idx] };
};
const names = (rows) => rows.map((r) => r.name);

test("editForm leaves an empty date empty and shapes a stored one for the input", async () => {
    const grid = makeGrid([...ROWS, { id: 3, name: "Gamma" }]);
    select(grid, 0);
    await grid.editForm();
    assert.equal(grid.data.since, null); // was null — not "Invalid Date"
    assert.equal(grid.data.until, "2026-05-06T07:08");
    select(grid, 1);
    await grid.editForm();
    assert.equal(grid.data.since, "2024-02-29");
    assert.equal(grid.data.until, ""); // was "" — not the moment the form opened
    select(grid, 2);
    await grid.editForm();
    assert.equal("since" in grid.data, false); // absent in the row: still absent, not "now"
});

test("add, edit and delete post the §4 shape and land on screen", async () => {
    const grid = makeGrid();
    posts.length = 0;
    select(grid, -1);
    grid.data = { name: "Gamma" };
    grid.form.oper = "add";
    await grid.validate();
    assert.deepEqual(posts[0], { oper: "add", data: { id: "", name: "Gamma", since: "", until: "" } }); // the CSRF token travels as a header
    assert.deepEqual(grid.rows.map((r) => r.name), ["Gamma", "Alpha", "Beta"]);
    assert.equal(grid.state.total, ROWS.length + 1);

    select(grid, 2); // Beta, shifted down by the insert
    grid.data.name = "Beta!";
    grid.form.oper = "edit";
    await grid.validate();
    assert.deepEqual(posts[1], { oper: "edit", data: { id: 2, name: "Beta!", since: "2024-02-29", until: "" } });
    assert.equal(grid.rows[2].name, "Beta!");

    grid.form.oper = "del";
    await grid.validate();
    assert.equal(posts[2].oper, "del");
    assert.deepEqual(names(grid.rows), ["Gamma", "Alpha"]);
    assert.deepEqual(names(grid._rawRows), ["Gamma", "Alpha"]); // the quick filter repaints from these
    assert.equal(grid.state.total, ROWS.length);
});

test("an onSubmitted hook that returns nothing leaves the form's data on the saved row", async () => {
    const grid = makeGrid();
    grid.form.onSubmitted = () => {}; // e.g. one that only closes a custom modal
    select(grid, 1);
    grid.data.name = "Beta!";
    grid.form.oper = "edit";
    await grid.validate();
    assert.deepEqual(grid.data, { ...grid.rows[1] }); // not undefined: the delete confirm reads the key from it
    grid.deleteDialog();

    grid.form.onSubmitted = (row) => ({ ...row, name: "from the hook" });
    await grid.validate();
    assert.equal(grid.data.name, "from the hook"); // a returned row still replaces it
    document.querySelectorAll("dialog").forEach((d) => d.remove());
});

test("an edit or delete whose row is no longer selected sends nothing and touches no row", async () => {
    const grid = makeGrid();
    posts.length = 0;
    select(grid, -1); // e.g. a refetch while the form was open: selection is index-keyed and got cleared
    grid.form.oper = "edit";
    grid.data = { ...grid.rows[1], name: "Beta!" };
    await grid.validate();
    grid.form.oper = "del";
    await grid.validate();
    assert.equal(posts.length, 0); // nothing went to the wire
    assert.ok(!Object.keys(grid.rows).includes("undefined")); // the edit did not land on rows[undefined]
    assert.deepEqual(grid.rows.map((r) => r.name), ["Alpha", "Beta"]); // the delete did not take row 0 off the screen
    assert.ok(document.querySelector("dialog")); // …and the user was told
});

test("the delete confirms show the row's own words as text, never as markup", () => {
    const markup = "<img src=x onerror=alert(1)>";
    const grid = makeGrid([{ id: markup, name: markup }]);
    select(grid, 0);
    grid.deleteDialog();
    let message = [...document.querySelectorAll("dialog ul")].pop();
    assert.equal(message.querySelector("img"), null);
    assert.ok(message.textContent.includes(markup)); // the key itself, as text

    grid.form.deleteDisplay = (row) => row.name;
    grid.deleteDialog();
    message = [...document.querySelectorAll("dialog ul")].pop();
    assert.equal(message.querySelector("img"), null);
    assert.ok(message.textContent.includes(markup)); // the display line, as text

    grid.deleteUrl = "/files";
    grid.form.oper = "add";
    grid.data.doc = { name: `${markup}.pdf`, downloadkey: "k1" };
    grid.DeleteFile("doc");
    message = [...document.querySelectorAll("dialog ul")].pop();
    assert.equal(message.querySelector("img"), null); // an uploaded file's name is data too
    document.querySelectorAll("dialog").forEach((d) => d.remove());
});
