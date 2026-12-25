// @ts-check

// Grid component strings. Values come from the framework's i18n
// (en.ini / id.ini); en "showing"/"of"/"load_more"/"no_data" were missing
// from en.ini and mirror the component's own English defaults. Apps add
// locales by extending `messages` and passing settings.locale.

// Shape per locale: flat "table.*" string keys for t(), plus a nested
// `captions` object whose values are strings and (n) => string plucks.
/** @type {Record<string, any>} */
export const messages = {
    en: {
        // captions mirror the component defaults; a page overrides via
        // settings.captions regardless of locale
        captions: {
            Add: "New", Edit: "Edit", Delete: "Delete", Print: "Print",
            Search: "Search", Filter: "Filter", Apply: "Apply", Clear: "Clear",
            Select: "-- Select --", SelectAll: "Select all", SelectRow: "Select row",
            From: "From", To: "To", Enter: "Enter ",
            Ok: "Save", Cancel: "Cancel", Previous: "Previous", Next: "Next",
            Retry: "Retry", Dismiss: "Dismiss", LoadError: "Failed to load data",
            LoadErrorHint: "An error occurred while loading data", NoData: "No data available",
            Showing: "Showing", Of: "of",
            Required: "This field is required", InvalidEmail: "Invalid email format",
            InvalidFormat: "Invalid format", FieldsMatch: "Fields must match",
            InvalidValue: "Invalid value", ValidationFailed: "Validation failed",
            MinLength: (/** @type {number} */ n) => `Minimum ${n} characters`, MaxLength: (/** @type {number} */ n) => `Maximum ${n} characters`,
            MinValue: (/** @type {number} */ n) => `Minimum ${n}`, MaxValue: (/** @type {number} */ n) => `Maximum ${n}`,
            ConfirmDelete: "Delete this data?", Discard: "Discard changes?",
            DiscardMessage: "Unsaved changes on this form. Close it?",
            AnErrorOccurred: "An error occurred",
        },
        "table.showing": "Showing",
        "table.of": "of",
        "table.loading": "Loading",
        "table.load_more": "Load more",
        "table.no_data": "No data available",
        "table.no_data_description": "Try adjusting your search or filter criteria",
        "table.error_title": "Unable to load data",
        "table.error_generic": "An unexpected error occurred while loading the table data",
        "table.retry": "Retry",
        "table.dismiss": "Dismiss",
        "table.new_btn": "New",
        "table.edit_btn": "Edit",
        "table.delete_btn": "Delete",
        "table.print_btn": "Print",
        "table.search": "Search",
        "table.filter": "Filter",
        "table.enter": "Enter",
        "table.from": "From",
        "table.to": "To",
        "table.select": "Select",
        "table.select_option": "Select an option",
        "table.export_btn": "Export",
        "table.export_csv": "Export as CSV",
        "table.export_excel": "Export as Excel",
        "table.export_json": "Export as JSON",
        "table.export_selected": "Export Selected",
        "table.apply_filter": "Apply Filter",
        "table.clear_filter": "Clear",
    },
    id: {
        // Indonesian, verbatim from the framework's id.ini-era component defaults
        captions: {
            Add: "Baru", Edit: "Edit", Delete: "Hapus", Print: "Cetak",
            Search: "Cari", Filter: "Filter", Apply: "Terapkan", Clear: "Bersihkan",
            Select: "-- Pilih --", SelectAll: "Pilih semua", SelectRow: "Pilih baris",
            From: "Dari", To: "Sampai", Enter: "Isi ",
            Ok: "Simpan", Cancel: "Batal", Previous: "Sebelumnya", Next: "Berikutnya",
            Retry: "Coba lagi", Dismiss: "Tutup", LoadError: "Gagal memuat data",
            LoadErrorHint: "Terjadi kesalahan saat memuat data", NoData: "Tidak ada data",
            Showing: "Menampilkan", Of: "dari",
            Required: "Wajib diisi", InvalidEmail: "Format email tidak valid",
            InvalidFormat: "Format tidak valid", FieldsMatch: "Isian harus sama",
            InvalidValue: "Isian tidak valid", ValidationFailed: "Validasi gagal",
            MinLength: (/** @type {number} */ n) => `Minimal ${n} karakter`, MaxLength: (/** @type {number} */ n) => `Maksimal ${n} karakter`,
            MinValue: (/** @type {number} */ n) => `Minimal ${n}`, MaxValue: (/** @type {number} */ n) => `Maksimal ${n}`,
            ConfirmDelete: "Hapus data ini?", Discard: "Buang perubahan?",
            DiscardMessage: "Perubahan pada form ini belum disimpan. Tutup form?",
            AnErrorOccurred: "Terjadi kesalahan",
        },
        "table.showing": "Menampilkan",
        "table.of": "dari",
        "table.loading": "Memuat",
        "table.load_more": "Muat lagi",
        "table.no_data": "Tidak ada data yang tersedia",
        "table.no_data_description": "Coba sesuaikan kriteria pencarian atau filter Anda",
        "table.error_title": "Tidak dapat memuat data",
        "table.error_generic": "Terjadi kesalahan tak terduga saat memuat data tabel",
        "table.retry": "Coba Lagi",
        "table.dismiss": "Tutup",
        "table.new_btn": "Baru",
        "table.edit_btn": "Edit",
        "table.delete_btn": "Hapus",
        "table.print_btn": "Cetak",
        "table.search": "Cari",
        "table.filter": "Filter",
        "table.enter": "Masukkan",
        "table.from": "Dari",
        "table.to": "Ke",
        "table.select": "Pilih",
        "table.select_option": "Pilih opsi",
        "table.export_btn": "Ekspor",
        "table.export_csv": "Ekspor sebagai CSV",
        "table.export_excel": "Ekspor sebagai Excel",
        "table.export_json": "Ekspor sebagai JSON",
        "table.export_selected": "Ekspor yang Dipilih",
        "table.apply_filter": "Terapkan",
        "table.clear_filter": "Bersihkan",
    },
};

/**
 * Translate a key: the locale's set, then English, then the key itself (a
 * visible missing-translation marker beats a silent blank).
 * @param {string} key
 * @param {string} [locale]
 * @returns {string}
 */
export function translate(key, locale) {
    const set = messages[locale ?? "en"] ?? messages.en;
    return set[key] ?? messages.en[key] ?? key;
}
