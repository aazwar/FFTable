// Hand-written public types for @aazwar/fftable — exactly the surface
// dist/fftable.js (src/js/esm.js) exports. The source stays plain JS; this
// file is the type contract behind docs/settings.md + docs/features.md.
// The script-tag build (dist/fftable.min.js) attaches the same FFTable
// object to window.FFTable; these types cover the ESM entry.

/** A row object as it travels the wire and sits in `rows` / `data`. */
export type Row = Record<string, any>;

/** Form operation the grid submits (protocol §4). */
export type Oper = "add" | "edit" | "del";

/** One staged transaction (see `table.transactional`, `state.pendingOps`, `commitChanges()`). */
export interface StagedOp {
    oper: Oper;
    pk: Record<string, unknown>;
    data: Row;
    before?: Row | null;
}

/** Parsed option item produced by ffOptions() and consumed by select fields. */
export interface OptionItem {
    value: any;
    label: any;
}

/** "Active#1|Suspended#2", ["a", "b"], or pre-parsed items. */
export type OptionInput = string | Array<string | OptionItem>;

/** Cell formatter; returning HTML needs `raw: true` on the field. */
export type Formatter = (value: any, name: string, row: Row) => string;

/** One cell of a footer summary row (`table.footerData`). */
export interface FooterCell {
    /** The column it sits under. */
    name: string;
    value: any;
    formatter?: Formatter;
    /** Extra class: a string, or a function of the value. */
    class?: string | ((value: any) => string);
    /** Render the formatter's result as HTML. */
    raw?: boolean;
}

/** Value transform around load/save. */
export type ValueTransform = (value: any, name: string, row: Row) => any;

/** Wire sort entry (protocol §1). */
export interface SortEntry {
    col: string;
    sort?: "asc" | "desc";
}

/** Standing condition the user cannot clear (master-detail). */
export interface LimitCondition {
    col: string;
    op: string;
    value: any;
}

/** Wire request parameters, bound to the grid UI (protocol §1). */
export interface WireParams {
    pos?: number;
    size?: number;
    search?: string;
    sort?: SortEntry[];
    searchable?: Array<{ col: string; op: string }>;
    filter?: Array<{
        title?: string;
        col: string;
        name: string;
        op: string;
        value: string;
        /** Second bound of a BETWEEN / outside range. */
        value2?: string;
        /** A checkbox facet of distinct loaded values (matches through IN). */
        facet?: boolean;
        /** The facet's "(blank)" box: null and empty values ride as this flag. */
        blank?: boolean;
    }>;
    limit?: LimitCondition[];
    fields?: string[];
}

/** One validation rule: primitive config, or { value, message }. */
export type RuleConfig = boolean | number | string | { value?: any; message?: string };

export interface FieldValidation {
    required?: RuleConfig;
    email?: RuleConfig;
    minLength?: RuleConfig;
    maxLength?: RuleConfig;
    /** Numeric minimum / maximum. */
    min?: RuleConfig;
    max?: RuleConfig;
    /** RegExp source string. */
    pattern?: RuleConfig;
    /** Name of the other field the value must match. */
    matches?: RuleConfig;
    /** Endpoint URL ("async:/check"), answered by { valid, message }. */
    async?: string | { url: string };
    /** Page-own rule: return true or the error string. */
    custom?: (value: any) => true | string;
}

/** One column: a `fields` entry. */
export interface FFTableField {
    /** The data key. */
    name: string;
    /** Header text. */
    title?: string;
    /** text, number, email, date, textarea, select, radio, file, uploader, … */
    type?: string;
    /** Include in search; the value is the wire op ("like", "eq", "gte", …). */
    searchable?: boolean | string;
    /** Include in the filter panel; string = op ("LIKE"), object = { op, value, facet }. A facet entry renders as a checkbox list of distinct loaded values (client-side IN — wire grids narrow the loaded page, protocol v1 has no IN op). */
    filter?: boolean | string | { op?: string; value?: string; facet?: boolean };
    sortable?: boolean;
    visible?: boolean;
    /** Out of the table, but available to forms and formatters. */
    hidden?: boolean;
    /** Freeze the column at the start or end edge; pinned columns sort into a
     *  contiguous run there, order within the run follows `order`. */
    pin?: "left" | "right";
    /** Render the cell value as HTML. */
    raw?: boolean;
    formatter?: Formatter;
    decoder?: ValueTransform;
    encoder?: ValueTransform;
    /** Explicit column order. */
    order?: number;
    /** Namespace joined wire columns: "user" → user.name. */
    queryPrefix?: string;
    /** Extra class on this column's cells ("ff-num" right-aligns numbers). */
    class?: string;
    /** Inline cell editing (Pro). */
    inline?: boolean;
    /** Select/radio options, parsed with ffOptions(). */
    options?: OptionInput;
    /** Select/radio whose option lists reload when these fields change. */
    watch?: string[];
    validation?: string | FieldValidation;
    default?: any;
    /** Excluded from the wire payload (UI-only fields). */
    virtual?: boolean;
}

/** Extra toolbar button, rendered after (or, flagged, before) the built-ins. */
export interface ToolbarButton {
    title?: string;
    icon?: string;
    /** Decides per render whether the button shows; receives the selected row count and the form data. */
    show?: (selectionCount: number, data: Row) => boolean;
    /** Runs on click with the form data and the component. */
    action?: (data: Row, component: FFTableComponent) => void;
    /** Render before the search box instead of after the built-in buttons. */
    first_position?: boolean;
}

/** Action overrides; each built-in action can be replaced wholesale. */
export interface TableActions {
    add?: () => void;
    edit?: (data: Row) => void;
    del?: (data: Row) => void;
    csv?: (rows: Row[]) => void;
    csvSelected?: (rows: Row[]) => void;
    /** Copy the given rows to the clipboard as TSV; defaults to `copySelected()`. */
    copySelected?: (rows: Row[]) => void;
    json?: (rows: Row[]) => void;
    excel?: (rows: Row[]) => void;
    print?: (rows: Row[]) => void;
}

/** Any word the grid shows; the numeric-rule captions receive the number. */
export type Captions = Record<string, string | ((n: number) => string)>;

/** The `table.*` settings. */
export interface TableSettings {
    id?: string;
    /** Backend endpoint answering the table protocol (spec/PROTOCOL.md). */
    url?: string;
    /** Client-side mode: plain array; search/filter/sort/paging run in the browser. */
    data?: Row[];
    /** Rows per page, 30 by default. Anything but a positive integer falls back to the default with a console warning. */
    pageSize?: number;
    /** Initial sorting, applied left to right. */
    sort?: SortEntry[];
    sorting?: "single" | "multiple" | "none";
    searchBox?: boolean;
    /** Show the client-side quick filter input (matches any visible column; never sent to the server). */
    quickFilter?: boolean;
    exportable?: boolean;
    addable?: boolean;
    editable?: boolean;
    deletable?: boolean;
    selection?: "none" | "single" | "multiple";
    selectionCheckbox?: boolean;
    printable?: boolean;
    showToolbar?: boolean;
    showFilter?: boolean;
    /** Per-column lock: { name: false }. */
    sortable?: Record<string, boolean>;
    /** Per-column cell formatters (field.formatter lands here too). */
    formatter?: Record<string, Formatter>;
    noDataMessage?: string;
    noDataDescription?: string;
    density?: "normal" | "compact";
    /** Page width of the table wrapper. */
    width?: "sm" | "md" | "lg" | "dynamic" | "full";
    /** Scroll container id + extra class — pair them. */
    containerId?: string;
    containerClass?: string;
    /** Static string or per-row callback; a background it supplies wins over bg-white. */
    rowClass?: string | ((rowIndex: number, row: Row) => string);
    /** `col` is the column name. */
    cellClass?: ((rowIndex: number, colIndex: number, row: Row, col: string) => string | Record<string, boolean>) | null;
    toolbar?: ToolbarButton[];
    /** Standing conditions the user cannot clear (master-detail). */
    limit?: LimitCondition[];
    actions?: TableActions;
    /** Master table id — this grid follows its selection. */
    masterId?: string;
    /** Receives the master's selected row; returns this grid's `limit`. */
    onMasterChange?: (row: Row) => LimitCondition[];
    /** After every load. */
    onFetched?: (params: WireParams) => void;
    /** Once, before any data exists (distinct from form.onFirstLoad). */
    onInit?: () => void;
    /** Skip the first fetch until told. */
    deferLoading?: boolean;
    /** Load the next page when scrolling nears the bottom. */
    progressiveLoad?: boolean;
    /** Drag a column's edge to resize; double-click a handle resets the width. */
    resizable?: boolean;
    /** Toolbar menu to show/hide columns. */
    columnsMenu?: boolean;
    /** Stable localStorage key for the column layout (visibility + widths). */
    stateKey?: string;
    /** Wire grids: stage add/edit/del locally and commit them as one atomic bulk post (protocol §4.3). Ignored on local grids. */
    transactional?: boolean;
    /** Group data rows by this column's value (client-side, page-local). */
    groupBy?: string;
    /** Render rows as a tree linked by this column (parent value = the `form.pk` of the parent row). Wire-mode first expansion fetches children with a `=` filter on this column — no protocol change. Wins over `groupBy`. */
    parentKey?: string;
    /** Footer summary rows, each a list of cells (see `setFooterVal`). */
    footerData?: FooterCell[][];
}

/** The `form.*` settings. */
export interface FormSettings {
    id?: string;
    modalId?: string;
    /** Primary key column(s); without pk the Delete button hides. */
    pk?: string | string[];
    /** Submit endpoint (add/edit/del envelope, protocol §4). */
    url?: string;
    /** Field list the (Pro) generated modal renders; core pages write their own. */
    fields?: FFTableField[];
    /** Hand-written modal element ids, replacing the generated one. */
    addFormModal?: string;
    editFormModal?: string;
    /** Once: after the first fetch succeeds, or right at init with `table.deferLoading`. A returned row replaces the form data. */
    onFirstLoad?: (data: Row) => Row | void;
    /** Before the form is shown: (data, oper, the filter panel entries). A returned row replaces the form data. */
    onShow?: (data: Row, oper: Oper, filter?: WireParams["filter"]) => Row | void | Promise<Row | void>;
    /** After a successful submit; a returned row replaces the form's data. */
    onSubmitted?: (row: Row, oper: Oper) => Row | void | Promise<Row | void>;
    /** Keep the modal open for back-to-back inserts. */
    continousInsert?: boolean;
    /** Transform the payload before submit (await allowed). */
    preSubmit?: (data: Row, oper: Oper) => Row | Promise<Row>;
    /** Document title during print (default "Table"). */
    printTitle?: string;
    /** Base name of export files (default "Data"). */
    object?: string;
    /** Delete-dialog display line; receives the row. */
    deleteDisplay?: (data: Row) => string;
    /** Cascading select partners, collected from field.watch. */
    watch?: string[];
}

/** Per-locale dictionaries; apps extend `messages` with their own locales. */
export interface LocaleMessages {
    captions?: Captions;
    /** Component strings, resolved by dotted t() keys; flat dotted keys also win. */
    table?: Record<string, string>;
    [key: string]: any;
}

/** Everything set on the FFTable({...}) argument; nothing is required. */
export interface FFTableSettings {
    /** The columns. */
    fields?: FFTableField[];
    /** Locale key into `messages` ("en", "id", …); default: browser locale. */
    locale?: string;
    /** Last-word word overrides on top of the locale dictionary. */
    captions?: Captions;
    /** Wire parameters; usually left alone, bound to the UI. */
    params?: WireParams;
    /** Upload endpoint (FormData: file, section, other + CSRF); enables the uploader. */
    uploadUrl?: string;
    /** Remove-upload endpoint (DeleteFile needs it). */
    deleteUrl?: string;
    /** Opens the file picker for a field; called by upload buttons. */
    uploadProcess?: (section?: string) => void;
    /** Lands the server's upload response; the default auto-saves in edit mode. */
    UploadCallback?: (data: any, section?: string) => void;
    /** Removes the uploaded value. */
    DeleteFile?: (section?: string) => void;
    table?: TableSettings;
    form?: FormSettings;
}

/**
 * The Alpine component object (x-data). Templates resolve it dynamically,
 * so unlisted members stay reachable — this surface is what the docs and
 * event hooks touch.
 */
export interface FFTableComponent {
    meta: { loading: boolean; saving: boolean; progressiveLoading: boolean; error: { message: string } | null };
    params: WireParams;
    /** Runtime state: row totals and paging, the staged ops, and the row/selection state the template binds to. */
    state: { total: number; pos: number; count: number; pendingOps: StagedOp[]; [key: string]: any };
    fields: FFTableField[];
    captions: Captions;
    form: FormSettings & { oper?: Oper };
    table: TableSettings;
    rows: Row[];
    sort: SortEntry[];
    /** Indices of the selected rows. */
    selection: number[];
    /** The form's working copy of the current row. */
    data: Row;
    errors: Record<string, string>;
    firstLoadDone: boolean;
    /** Per-column pixel widths (name → px); empty = auto layout. */
    colWidths: Record<string, number>;
    init(): void;
    /** Show/hide a column; hiding the last visible one is a no-op. */
    toggleColumn(name: string): void;
    /** Make every non-hidden column visible. */
    showAllColumns(): void;
    /** Cycle a field's pin: left → right → off. */
    cyclePin(field: FFTableField): void;
    /** Sticky inset + seam shadow style for a column ("" when unpinned). */
    pinStyle(col: string): string;
    /** Effective pin side of a column ("__selection" pins with the left run). */
    pinSide(col: string): "" | "left" | "right";
    /** Current quick filter term (client-side only, never on the wire). */
    quick: string;
    /** Re-apply the quick filter to the loaded rows. */
    applyQuickFilter(): void;
    /** Copy the selected rows to the clipboard as TSV (header + visible columns). */
    copySelected(): void;
    /** Clear the saved layout + state and restore config defaults. */
    resetState(): void;
    /** Group blocks (markers + row refs) derived from the flat rows; empty rows when a group is collapsed. */
    readonly rowGroups: { value: any; key: string; rows: { row: Row; idx: number }[]; count: number; sums: Record<string, number>; collapsed: boolean }[];
    /** Session set of collapsed group keys. */
    collapsedGroups: Set<string>;
    /** Toggle a group's collapsed state by key. */
    toggleGroup(key: string): void;
    /** Session set of expanded tree node ids (strings of `form.pk`). */
    expandedNodes: Set<string>;
    /** Toggle a tree node: expand, collapse, or (wire mode, first time) fetch its children — then a promise that resolves once they merged. */
    toggleNode(id: unknown): void | Promise<void>;
    /** Whether the row shows an expand chevron: known children, or an unloaded wire node. */
    isBranch(row: Row): boolean;
    /** Whether the row is currently rendered: false when a tree ancestor is collapsed. */
    isRowHidden(index: number): boolean;
    /** Wire-mode facet state: field name → checked values (local mode keeps them in the IN filter entry). */
    facets: Record<string, string[]>;
    /** Currently checked values for one facet column, regardless of mode. */
    facetState(name: string): string[];
    /** Distinct loaded values with self-excluding counts for one facet column. */
    facetValues(name: string): { value: string; count: number }[];
    /** Replace a facet's checked values (empty array clears it). */
    setFacet(name: string, values: string[]): void;
    /** Record one app-owned op (e.g. a Pro inline-edit hook) without touching the wire. */
    stageOp(op: StagedOp & { row?: Row }): void;
    /** Pop the newest staged op and revert its on-screen effect. */
    undoChange(): void;
    /** POST every staged op as one atomic §4.3 bulk transaction, then refetch. */
    commitChanges(): Promise<void>;
    /** Drop every staged op and refetch server truth. */
    discardChanges(): void;
    /** Toggle one value in a facet and re-apply. */
    toggleFacet(name: string, value: string): void;
    /** Set a footer summary cell. */
    setFooterVal(prop: string, newValue: any): void;
    [key: string]: any;
}

/** Build the grid. Register once — `Alpine.data("fftable", FFTable)` — or return it from a factory. */
export function FFTable(settings: FFTableSettings): FFTableComponent;

/** Parse option config into { value, label } items; already-parsed arrays pass through. */
export function ffOptions(option?: OptionInput | null): OptionItem[];

/** Locale dictionaries ("en", "id", …); extend for your own locales. */
export const messages: Record<string, LocaleMessages>;

/** A dialog button; `onclick` gets a controller with close() as `this`. */
export interface DialogButton {
    title: string;
    type?: string;
    onclick?: (this: { close(value?: string): void }) => void;
}

export interface ShowPopupOptions {
    /** Plain text. */
    title?: string;
    /** Rendered as HTML — the http errors carry `<br>`. Escape anything that is not the grid's own word. */
    message?: string;
    type?: string;
    buttons?: DialogButton[];
    align?: string;
    okTitle?: string;
    cancelTitle?: string;
    /** Runs before the dialog closes on Ok. */
    onOk?: (values?: any) => void;
}

/** General popup; resolves true on Ok, false on Cancel, undefined on Escape. */
export function showPopup(opt: ShowPopupOptions): Promise<boolean | string | undefined>;

/** Confirm dialog: true on Ok (after onOk), false on Cancel, undefined on Escape. */
export function popupDialog(
    title: string,
    message: string,
    onOk?: (values?: any) => void,
    inputs?: unknown[],
): Promise<boolean | undefined>;

/**
 * Rebind every Alpine touchpoint — mount/unmount and the component runtime —
 * to `alpine`. Default: the entry's own peer import (your bundler resolves
 * it). Pass a host's running instance to share one runtime with it, e.g.
 * `setAlpine(window.Alpine)` on a Livewire page. The injected instance owns
 * its lifecycle: mount() never starts it — start it yourself, as script tags
 * and framework bundles do.
 */
export function setAlpine(alpine: any): void;

/** The Alpine instance this entry resolved (re-export of "alpinejs"). */
export const Alpine: any;

/**
 * Mount a grid on a placeholder element without any script-tag entry or
 * window globals — the bundler/React/Vue path. Injects the markup, starts
 * Alpine once and scopes later mounts with initTree. Returns the component
 * object (Alpine drives init(); read state after a tick).
 */
/** Options for mount() — today just the wrapper hook. */
export interface MountOptions {
    /**
     * Patches the component before Alpine registers it — the hook the React
     * wrapper and `extendFFTable()` ride. Patching the returned component
     * comes too late: whenever mount() starts Alpine itself, init() has
     * already run, so a wrap around init() never fires.
     */
    extend?: (component: FFTableComponent) => FFTableComponent;
}

export function mount(el: HTMLElement, settings: FFTableSettings, options?: MountOptions): FFTableComponent;

/** Tear down one mounted grid (wrapper frameworks call this on unmount). */
export function unmount(el: HTMLElement): void;

/**
 * Error/warning/info popup; `message` may be a string or the http error
 * object — an object renders its `message` field.
 */
export function popupError(
    message: string | { message?: string } | null | undefined,
    title?: string,
    onOk?: (values?: any) => void,
): Promise<boolean | undefined>;

export function popupWarning(
    message: string | { message?: string } | null | undefined,
    title?: string,
    onOk?: (values?: any) => void,
): Promise<boolean | undefined>;

export function popupInfo(
    message: string | { message?: string } | null | undefined,
    title?: string,
    onOk?: (values?: any) => void,
): Promise<boolean | undefined>;
