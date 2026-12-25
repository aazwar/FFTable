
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

test("every locale exposes the same key set as en (captions + flat keys)", async () => {
    const { messages } = await import("../src/js/i18n.js");
    const enFlat = Object.keys(messages.en).filter((k) => k !== "captions").sort();
    const enCap = Object.keys(messages.en.captions).sort();
    for (const locale of ["id", "ar", "ja"]) {
        const dict = messages[locale];
        assert.deepEqual(Object.keys(dict).filter((k) => k !== "captions").sort(), enFlat, `${locale} flat keys`);
        assert.deepEqual(Object.keys(dict.captions).sort(), enCap, `${locale} captions keys`);
    }
});

test("isRtl covers rtl scripts and their language prefixes", async () => {
    const { isRtl, messages } = await import("../src/js/i18n.js");
    assert.ok(isRtl("ar"));
    assert.ok(isRtl("ar-SA"));
    assert.ok(isRtl("he"));
    assert.ok(!isRtl("ja"));
    assert.ok(!isRtl("id"));
    assert.ok(!isRtl(undefined));
    // bundle sanity: ar and ja dictionaries exist
    assert.ok(messages.ar && messages.ja);
});
