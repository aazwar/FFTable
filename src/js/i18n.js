// @ts-check

// Grid component strings. Values come from the framework's i18n
// (en.ini / id.ini); en "showing"/"of"/"load_more"/"no_data" were missing
// from en.ini and mirror the component's own English defaults. Apps add
// locales by extending `messages` and passing settings.locale.

// One shape for translators: per locale, a nested `table` object (component
// strings, resolved by dotted t() keys) and a nested `captions` object
// (settings strings and (n) => string plucks, merged into the component).
// Apps may still extend a locale with flat dotted keys; the resolver checks
// flat first.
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
        table: {
            showing: "Showing",
            of: "of",
            loading: "Loading",
            load_more: "Load more",
            columns: "Columns",
            select_row: "Select row",
            select_all: "Select all rows",
            toggle_group: "Toggle group",
            toggle_node: "Toggle branch",
            facet_clear: "Clear",
            facet_blank: "(blank)",
            pending_changes: "pending changes",
            commit: "Commit",
            discard: "Discard",
            undo: "Undo",
            filter_panel: "Filter panel",
            show_all: "Show all",
            pin: "Pin",
            no_data: "No data available",
            no_data_description: "Try adjusting your search or filter criteria",
            error_title: "Unable to load data",
            error_generic: "An unexpected error occurred while loading the table data",
            retry: "Retry",
            dismiss: "Dismiss",
            new_btn: "New",
            edit_btn: "Edit",
            delete_btn: "Delete",
            print_btn: "Print",
            search: "Search",
            quick_filter: "Quick filter",
            filter: "Filter",
            enter: "Enter",
            from: "From",
            to: "To",
            select: "Select",
            select_option: "Select an option",
            export_btn: "Export",
            export_csv: "Export as CSV",
            copy_selected: "Copy selected",
            export_excel: "Export as Excel",
            export_json: "Export as JSON",
            export_selected: "Export Selected",
            apply_filter: "Apply Filter",
            clear_filter: "Clear",
        },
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
        table: {
            showing: "Menampilkan",
            of: "dari",
            loading: "Memuat",
            load_more: "Muat lagi",
            columns: "Kolom",
            select_row: "Pilih baris",
            select_all: "Pilih semua baris",
            toggle_group: "Buka-tutup grup",
            toggle_node: "Buka-tutup cabang",
            facet_clear: "Bersihkan",
            facet_blank: "(kosong)",
            pending_changes: "perubahan menunggu",
            commit: "Simpan",
            discard: "Buang",
            undo: "Urungkan",
            filter_panel: "Panel filter",
            show_all: "Tampilkan semua",
            pin: "Sematkan",
            no_data: "Tidak ada data yang tersedia",
            no_data_description: "Coba sesuaikan kriteria pencarian atau filter Anda",
            error_title: "Tidak dapat memuat data",
            error_generic: "Terjadi kesalahan tak terduga saat memuat data tabel",
            retry: "Coba Lagi",
            dismiss: "Tutup",
            new_btn: "Baru",
            edit_btn: "Edit",
            delete_btn: "Hapus",
            print_btn: "Cetak",
            search: "Cari",
            quick_filter: "Filter cepat",
            filter: "Filter",
            enter: "Masukkan",
            from: "Dari",
            to: "Ke",
            select: "Pilih",
            select_option: "Pilih opsi",
            export_btn: "Ekspor",
            export_csv: "Ekspor sebagai CSV",
            copy_selected: "Salin yang dipilih",
            export_excel: "Ekspor sebagai Excel",
            export_json: "Ekspor sebagai JSON",
            export_selected: "Ekspor yang Dipilih",
            apply_filter: "Terapkan",
            clear_filter: "Bersihkan",
        },
    },
    ar: {
        captions: {
            Add: "إضافة", Edit: "تعديل", Delete: "حذف", Print: "طباعة",
            Search: "بحث", Filter: "تصفية", Apply: "تطبيق", Clear: "مسح",
            Select: "-- اختر --", SelectAll: "تحديد الكل", SelectRow: "تحديد صف",
            From: "من", To: "إلى", Enter: "أدخل ",
            Ok: "حفظ", Cancel: "إلغاء", Previous: "السابق", Next: "التالي",
            Retry: "إعادة المحاولة", Dismiss: "إغلاق", LoadError: "فشل تحميل البيانات",
            LoadErrorHint: "حدث خطأ أثناء تحميل بيانات الجدول", NoData: "لا توجد بيانات",
            Showing: "يعرض", Of: "من",
            Required: "هذا الحقل مطلوب", InvalidEmail: "صيغة البريد الإلكتروني غير صالحة",
            InvalidFormat: "صيغة غير صالحة", FieldsMatch: "يجب أن تتطابق الحقول",
            InvalidValue: "قيمة غير صالحة", ValidationFailed: "فشل التحقق",
            MinLength: (/** @type {number} */ n) => `الحد الأدنى ${n} حرفًا`, MaxLength: (/** @type {number} */ n) => `الحد الأقصى ${n} حرفًا`,
            MinValue: (/** @type {number} */ n) => `الحد الأدنى ${n}`, MaxValue: (/** @type {number} */ n) => `الحد الأقصى ${n}`,
            ConfirmDelete: "حذف هذه البيانات؟", Discard: "تجاهل التغييرات؟",
            DiscardMessage: "تغييرات غير محفوظة في هذا النموذج. هل تريد إغلاقه؟",
            AnErrorOccurred: "حدث خطأ",
        },
        table: {
            showing: "يعرض",
            of: "من",
            loading: "جارٍ التحميل",
            load_more: "تحميل المزيد",
            columns: "الأعمدة",
            select_row: "تحديد الصف",
            select_all: "تحديد كل الصفوف",
            toggle_group: "طي/فتح المجموعة",
            toggle_node: "طي/فتح الفرع",
            facet_clear: "مسح",
            facet_blank: "(فارغ)",
            pending_changes: "تغييرات معلقة",
            commit: "حفظ",
            discard: "تجاهل",
            undo: "تراجع",
            filter_panel: "لوحة الفلاتر",
            show_all: "إظهار الكل",
            pin: "تثبيت",
            no_data: "لا توجد بيانات",
            no_data_description: "حاول تعديل معايير البحث أو التصفية",
            error_title: "تعذر تحميل البيانات",
            error_generic: "حدث خطأ غير متوقع أثناء تحميل بيانات الجدول",
            retry: "إعادة المحاولة",
            dismiss: "إغلاق",
            new_btn: "جديد",
            edit_btn: "تعديل",
            delete_btn: "حذف",
            print_btn: "طباعة",
            search: "بحث",
            quick_filter: "مرشح سريع",
            filter: "تصفية",
            enter: "أدخل",
            from: "من",
            to: "إلى",
            select: "اختر",
            select_option: "اختر خيارًا",
            export_btn: "تصدير",
            export_csv: "تصدير كـ CSV",
            copy_selected: "نسخ المحدد",
            export_excel: "تصدير كـ Excel",
            export_json: "تصدير كـ JSON",
            export_selected: "تصدير المحدد",
            apply_filter: "تطبيق التصفية",
            clear_filter: "مسح",
        },
    },
    ja: {
        captions: {
            Add: "新規", Edit: "編集", Delete: "削除", Print: "印刷",
            Search: "検索", Filter: "絞り込み", Apply: "適用", Clear: "クリア",
            Select: "-- 選択 --", SelectAll: "すべて選択", SelectRow: "行を選択",
            From: "から", To: "まで", Enter: "入力 ",
            Ok: "保存", Cancel: "キャンセル", Previous: "前へ", Next: "次へ",
            Retry: "再試行", Dismiss: "閉じる", LoadError: "データの読み込みに失敗しました",
            LoadErrorHint: "テーブルデータの読み込み中にエラーが発生しました", NoData: "データがありません",
            Showing: "表示", Of: "件中",
            Required: "この項目は必須です", InvalidEmail: "メールアドレスの形式が正しくありません",
            InvalidFormat: "形式が正しくありません", FieldsMatch: "入力内容が一致しません",
            InvalidValue: "値が無効です", ValidationFailed: "検証に失敗しました",
            MinLength: (/** @type {number} */ n) => `${n} 文字以上で入力してください`, MaxLength: (/** @type {number} */ n) => `${n} 文字以下で入力してください`,
            MinValue: (/** @type {number} */ n) => `${n} 以上の値を入力してください`, MaxValue: (/** @type {number} */ n) => `${n} 以下の値を入力してください`,
            ConfirmDelete: "このデータを削除しますか？", Discard: "変更を破棄しますか？",
            DiscardMessage: "保存されていない変更があります。閉じますか？",
            AnErrorOccurred: "エラーが発生しました",
        },
        table: {
            showing: "表示",
            of: "件中",
            loading: "読み込み中",
            load_more: "さらに読み込む",
            columns: "列",
            select_row: "行を選択",
            select_all: "すべての行を選択",
            toggle_group: "グループの開閉",
            toggle_node: "ブランチの開閉",
            facet_clear: "クリア",
            facet_blank: "(空)",
            pending_changes: "保留中の変更",
            commit: "確定",
            discard: "破棄",
            undo: "元に戻す",
            filter_panel: "フィルターパネル",
            show_all: "すべて表示",
            pin: "固定",
            no_data: "データがありません",
            no_data_description: "検索条件やフィルターを調整してください",
            error_title: "データを読み込めません",
            error_generic: "テーブルデータの読み込み中に予期しないエラーが発生しました",
            retry: "再試行",
            dismiss: "閉じる",
            new_btn: "新規",
            edit_btn: "編集",
            delete_btn: "削除",
            print_btn: "印刷",
            search: "検索",
            quick_filter: "クイックフィルター",
            filter: "絞り込み",
            enter: "入力",
            from: "から",
            to: "まで",
            select: "選択",
            select_option: "選択してください",
            export_btn: "エクスポート",
            export_csv: "CSVでエクスポート",
            copy_selected: "選択行をコピー",
            export_excel: "Excel でエクスポート",
            export_json: "JSON でエクスポート",
            export_selected: "選択項目をエクスポート",
            apply_filter: "フィルターを適用",
            clear_filter: "クリア",
        },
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
    /**
     * @param {any} set
     * @returns {string | undefined}
     */
    const resolve = (set) => {
        const flat = set[key];
        if (typeof flat === "string") return flat;
        const walked = key.split(".").reduce((o, part) => (o == null ? o : o[part]), set);
        return typeof walked === "string" ? walked : undefined;
    };
    return resolve(messages[locale ?? "en"] ?? messages.en) ?? resolve(messages.en) ?? key;
}

// Scripts that read right-to-left; the grid sets dir="rtl" on its root when
// the active locale belongs here (a page-set dir attribute wins).
export const rtlLocales = ["ar", "he", "fa", "ur"];

/** True when the locale code (or its language part) reads right-to-left. */
export function isRtl(/** @type {string} */ locale) {
    const lang = String(locale ?? "").toLowerCase().split("-")[0];
    return rtlLocales.includes(lang);
}
