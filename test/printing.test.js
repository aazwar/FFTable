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

after(() => dom.window.close());

function makeGrid() {
    document.body.innerHTML = `
      <div class="page-chrome">header</div>
      <div class="printable">
        <div data-fftable></div>
      </div>`;
    const grid = FFTable({
        fields: [
            { name: "id", title: "ID" },
            { name: "name", title: "Name" },
        ],
        form: { pk: "id" },
        table: { deferLoading: true, printable: true },
    });
    grid.init();
    return grid;
}

test("markPrinting scopes the print marker to this grid and afterprint clears it", () => {
    const grid = makeGrid();
    const event = { target: document.querySelector(".printable button") ?? document.querySelector(".printable") };
    grid.markPrinting(event);

    const scope = document.querySelector(".printable");
    assert.ok(scope.classList.contains("ff-printing"), "wrapper must carry the print marker");

    // a second marker call moves the marker (two grids never print together)
    document.body.insertAdjacentHTML("beforeend", `<div class="printable other"><div data-fftable></div></div>`);
    grid.markPrinting({ target: document.querySelector(".printable.other") });
    assert.equal(document.querySelectorAll(".ff-printing").length, 1);
    assert.ok(document.querySelector(".printable.other").classList.contains("ff-printing"));

    window.dispatchEvent(new window.Event("afterprint"));
    assert.equal(document.querySelectorAll(".ff-printing").length, 0, "afterprint must clean the marker up");
});

test("markPrinting without a printable wrapper anywhere is inert", () => {
    document.body.innerHTML = "<div>nothing printable</div>";
    const grid = makeGrid();
    // init injects its own .printable wrapper; a host with no grid at all
    // has none — markPrinting must not throw or invent a marker
    document.querySelectorAll(".printable").forEach((el) => el.remove());
    assert.doesNotThrow(() => grid.markPrinting({ target: document.body }));
    assert.equal(document.querySelectorAll(".ff-printing").length, 0);
});
