// Type-level contract check for src/types/fftable.d.ts — runs under
// `pnpm check` (tsc --noEmit), not node --test. Fails on wrong shapes,
// broken signatures, or settings objects losing typo detection.
import {
    FFTable,
    ffOptions,
    messages,
    mount,
    popupDialog,
    popupError,
    showPopup,
} from "../src/types/fftable";

const grid = FFTable({
    locale: "en",
    captions: { Ok: "Simpan", MinLength: (n) => `Minimal ${n} karakter` },
    fields: [
        { name: "id", title: "ID" },
        { name: "name", title: "Name", searchable: "like", validation: { required: true } },
        {
            name: "status",
            type: "select",
            options: "Active#1|Suspended#2",
            raw: true,
            formatter: (v, _name, row) => `${row.id}:${v}`,
        },
        {
            name: "amount",
            title: "Amount",
            searchable: "gte",
            filter: { op: "BETWEEN" },
            decoder: (v) => Number(v),
            encoder: (v) => String(v),
        },
        { name: "internal", hidden: true },
    ],
    table: {
        url: "/api/users",
        pageSize: 25,
        sort: [{ col: "name", sort: "asc" }],
        sorting: "single",
        selection: "multiple",
        selectionCheckbox: true,
        exportable: true,
        printable: true,
        rowClass: (_idx, row) => (row.amount > 100 ? "bg-amber-50" : ""),
        cellClass: (_r, _c, _row, col) => (col === "amount" ? { "ff-num": true } : ""), // col is the column name
        toolbar: [
            { title: "Log", icon: "↓", action: () => grid.loadMore(), first_position: true },
            // the template calls show(count, data) — a boolean here would throw at render
            { title: "Merge", show: (count, data) => count > 0 && data.id != null, action: (data, component) => void component.selection },
        ],
        actions: { del: (_data) => popupDialog("Delete", "", () => grid.deleteDialog()) },
        limit: [{ col: "tenant_id", op: "=", value: 42 }],
        masterId: "master",
        onMasterChange: (row) => [{ col: "customer_id", op: "=", value: row.id }],
        onFetched: (params) => void (params.pos && params.size),
        onInit: () => {},
        footerData: [[{ name: "amount", value: 0, formatter: (v) => String(v) }]],
        deferLoading: true,
        progressiveLoad: true,
        width: "full",
        density: "compact",
    },
    form: {
        pk: "id",
        url: "/api/users/save",
        onFirstLoad: (data) => ({ ...data, ready: true }), // a returned row replaces the form data
        onShow: (data, oper, filter) => (filter?.length ? { ...data, oper } : undefined),
        onSubmitted: async (row, oper) => ({ ...row, oper }),
        continousInsert: true,
        preSubmit: async (data, oper) => ({ ...data, oper }),
    },
    uploadUrl: "/upload",
    UploadCallback: (data, section) => void section,
});

grid.setFooterVal("amount", 123);
const sel: number[] = grid.selection;
void sel;
const staged: number = grid.state.pendingOps.length; // staged ops live on state, not the component root
const failed: string | null = grid.meta.error?.message ?? null;
void staged;
void failed;
void grid.toggleNode(1); // void, or a promise while wire-mode children load
mount(document.createElement("div"), { table: { data: [] } });
ffOptions("Active#1|Banned#0");
ffOptions(["a", "b"]);
ffOptions([{ value: 1, label: "One" }]);
messages["de"] = { captions: { Ok: "Simpan" }, table: { loading: "Lädt" } };
showPopup({
    title: "T",
    buttons: [{ title: "Go", onclick() { this.close(); } }],
}).then((v) => void v);
popupError("oops").then((ok) => {
    const b: boolean | undefined = ok;
    void b;
});
popupDialog("H", "B", () => {}).then((ok) => {
    const b: boolean | undefined = ok;
    void b;
});

// Typo'd settings keys must be rejected — that is the value of these types.
FFTable({
    table: {
        // @ts-expect-error — typo'd table key
        pageSzie: 5,
    },
});
