import { test, after } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { showPopup, popupDialog, popupError } from "../src/js/dialog.js";

const dom = new JSDOM("<!doctype html><html><body></body></html>");
globalThis.document = dom.window.document;
globalThis.Event = dom.window.Event;
// jsdom does not implement the dialog methods; supply spec-shaped ones.
const dialogProto = dom.window.HTMLDialogElement.prototype;
dialogProto.showModal = function () {
    this.open = true;
};
dialogProto.show = function () {
    this.open = true;
};
dialogProto.close = function (returnValue) {
    this.open = false;
    this.returnValue = returnValue ?? "";
    this.dispatchEvent(new dom.window.Event("close"));
};

// jsdom keeps timers alive and would hang the test process otherwise.
after(() => dom.window.close());

const dlg = () => document.querySelector("dialog");

const button = (label) =>
    [...dlg().querySelectorAll("button")].find((b) => b.textContent.trim() === label);

test("the popup ships component classes so its look never depends on scanned utilities", async () => {
    const p = showPopup({
        title: "Ship order",
        buttons: [
            { title: "Ship now", type: "ok" },
            { title: "Hold", onclick() { this.close("hold"); } },
            { title: "Cancel", type: "cancel" },
        ],
    });
    assert.ok(dlg().classList.contains("ff-popup"), "dialog element carries ff-popup");
    assert.ok(dlg().querySelector(".ff-popup-card"), "card carries ff-popup-card");
    assert.ok(button("Ship now").classList.contains("ff-popup-btn-primary"), "ok button is primary");
    assert.ok(button("Hold").classList.contains("ff-popup-btn"), "custom button styled");
    button("Ship now").click();
    assert.equal(await p, true);
});
const closeAll = () => {
    if (dlg()?.open) dlg().close();
};

test("popupDialog: Ok resolves true and invokes onOk", async () => {
    let called = 0;
    const p = popupDialog("Hapus", "Yakin?", () => called++);
    button("Ok").click();
    assert.equal(await p, true);
    assert.equal(called, 1);
});

test("popupDialog: Cancel resolves false and skips onOk", async () => {
    let called = 0;
    const p = popupDialog("Hapus", "Yakin?", () => called++);
    button("Cancel").click();
    assert.equal(await p, false);
    assert.equal(called, 0);
});

test("popupDialog: Escape resolves undefined", async () => {
    const p = popupDialog("Hapus", "Yakin?");
    dlg().dispatchEvent(new Event("cancel"));
    dlg().close();
    assert.equal(await p, undefined);
});

test("popupDialog: default title Konfirmasi and Cancel label", () => {
    popupDialog("", "msg");
    assert.equal(dlg().querySelector("h3").textContent, "Konfirmasi");
    assert.ok(button("Cancel"));
    closeAll();
});

test("popupError: object message renders its .message field", () => {
    popupError({ message: "Gagal simpan", errors: { name: "wajib" } });
    assert.ok(dlg().innerHTML.includes("Gagal simpan"));
    assert.ok(dlg().querySelector("svg"), "error icon rendered");
    closeAll();
});

test("popupError: string message renders as-is", () => {
    popupError("Uploader is not initialized");
    assert.ok(dlg().innerHTML.includes("Uploader is not initialized"));
    closeAll();
});

test("showPopup: legacy buttons contract — onclick gets close, runs before close", async () => {
    const order = [];
    const p = showPopup({
        title: "c",
        message: "m",
        type: "confirm",
        buttons: [
            {
                title: "Ok",
                type: "ok",
                onclick() {
                    order.push("onclick");
                    this.close();
                },
            },
            { title: "Batal", type: "cancel", onclick() { this.close(); } },
        ],
    });
    button("Ok").click();
    assert.equal(await p, undefined); // legacy close() carries no value
    assert.deepEqual(order, ["onclick"]);
});

test("showPopup: without buttons a single Ok closes it", async () => {
    const p = showPopup({ message: "info saja", type: "error" });
    assert.equal(dlg().querySelectorAll("button").length, 1);
    button("Ok").click();
    assert.equal(await p, true);
});

test("chained dialogs each get their own layer, removed after close", async () => {
    const first = popupDialog("a", "m", () => popupDialog("b", "m2"));
    button("Ok").click();
    await first;
    // the onOk chain opened a second dialog on its own element
    assert.equal(document.querySelectorAll("dialog").length, 1);
    await button("Ok").click();
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(document.querySelectorAll("dialog").length, 0);
});
