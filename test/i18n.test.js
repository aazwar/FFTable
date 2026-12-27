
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

test("every locale exposes the same key set as en (table + captions)", async () => {
    const { messages } = await import("../src/js/i18n.js");
    const enTable = Object.keys(messages.en.table).sort();
    const enCap = Object.keys(messages.en.captions).sort();
    for (const locale of ["id", "ar", "ja", "de"]) {
        const dict = messages[locale];
        assert.deepEqual(Object.keys(dict.table ?? {}).sort(), enTable, `${locale} table keys`);
        assert.deepEqual(Object.keys(dict.captions).sort(), enCap, `${locale} captions keys`);
    }
});

test("translate resolves dotted nested keys, flat app keys, en fallback", async () => {
    const { translate, messages } = await import("../src/js/i18n.js");
    assert.equal(translate("table.showing", "en"), "Showing");
    assert.equal(translate("table.showing", "ja"), "表示");
    // flat dotted keys that apps add themselves keep working
    messages.en["app.custom.title"] = "Custom";
    assert.equal(translate("app.custom.title", "en"), "Custom");
    delete messages.en["app.custom.title"];
    // unknown locale falls back to en, unknown key falls back to the key itself
    assert.equal(translate("table.showing", "xx"), "Showing");
    assert.equal(translate("table.nope", "id"), "table.nope");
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
