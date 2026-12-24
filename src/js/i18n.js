// @ts-check

// Grid component strings. Values come from the framework's i18n
// (en.ini / id.ini); en "showing"/"of"/"load_more"/"no_data" were missing
// from en.ini and mirror the component's own English defaults. Apps add
// locales by extending `messages` and passing settings.locale.

/** @type {Record<string, Record<string, string>>} */
export const messages = {
    en: {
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
