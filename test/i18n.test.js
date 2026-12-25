
import { test } from "node:test";
import assert from "node:assert/strict";
import { FFTable } from "../src/js/fftable.js";

// init() reads the URL for state restore; node has neither — deferLoading
// also skips the first fetch.
globalThis.location = { search: "" };
globalThis.window = { addEventListener() {}, removeEventListener() {} };

test("captions follow locale: english default, id overlay, user wins", () => {
    const en = FFTable({ table: { deferLoading: true } });
    en.init();
    assert.equal(en.captions.Add, "New");
    assert.equal(en.captions.Ok, "Save");

    const id = FFTable({ locale: "id", table: { deferLoading: true } });
    id.init();
    assert.equal(id.captions.Add, "Baru");
    assert.equal(id.captions.Ok, "Simpan");
    assert.equal(id.captions.Required, "Wajib diisi");

    const override = FFTable({ locale: "id", captions: { Add: "Tambah" }, table: { deferLoading: true } });
    override.init();
    assert.equal(override.captions.Add, "Tambah"); // user beats locale
    assert.equal(override.captions.Ok, "Simpan"); // locale still fills the rest
});
