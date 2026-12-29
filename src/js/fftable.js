"use strict";

import dayjs from "dayjs";
import { isRtl, messages } from "./i18n.js";
import { pagination } from "./pager.js";
import { ariaSortValue, sortIndex, toggleSort } from "./sort.js";
import { firstDisplayed, lastDisplayed, pageCount } from "./paging.js";
import { decodeRows, localMatch, localPage, pageFromResponse, quickMatch } from "./fetching.js";
import { alpining, functioning, valuing } from "./util.js";
import { toCsv, toTsv, toXlsHtml, toJson } from "./exporting.js";
import { escapeHtml, ffOptions, isFunction, saveAs } from "./util.js";
import { fetchData } from "./http.js";
import { popupDialog, popupError, showPopup } from "./dialog.js";
import { translate } from "./i18n.js";

// No framework runtime other than Alpine is consumed.

const DEFAULT_PAGE_SIZE = 30;

// Main FFTable function
/**
 * Events in the FFTable class:
 *
 * 1. form.onFirstLoad
 *    - Fired once, after the first fetch succeeds (immediately when deferLoading is set). This event allows for any custom initialization logic to be applied to the form data.
 *
 * 2. onShow
 *    - Fired when the form is shown. This event can be used to handle any additional logic or UI updates when the form is displayed.
 *
 * 3. onSubmitted
 *    - Fired after the form was submitted successfully. This event can be used to handle post-submit logic, such as closing the form or refreshing data.
 *
 * 4. table.onInit
 *    - Fired when the table component is initialized. This is a different moment from form.onFirstLoad: it runs before any data exists.
 *
 * 5. table.onMasterChange
 *    - Fired when the master table selection changes. This event allows for updating related data or triggering additional fetches based on the master selection.
 *
 * 6. onFetched
 *    - Fired after each load. This event can be used to handle any additional data processing or UI updates.
 *
 * 7. afterConstruct
 *    - Fired after the table is constructed. This event can be used to handle any additional configurations or data manipulations needed for the table.
 *
 *
 */

// Grids built on this page. The URL mirrors the state of a page's only grid (see readUrl).
let gridsOnPage = 0;

// The single Alpine coupling. Script-tag pages leave this unset and the
// fallback reads window.Alpine (set by the bundled CDN build). The ESM entry
// injects its own imported instance via setAlpine(), so bundler consumers
// never need a window global.
let alpineRef = null;

/** Register the Alpine instance this grid talks to (ESM entry calls this). */
export function setAlpine(alpine) {
  alpineRef = alpine;
}

const alpine = () => alpineRef ?? /** @type {any} */ (globalThis).Alpine;

/**
 * Register FFTable's custom directives on an Alpine instance. The CSP build
 * hard-disables x-html, so raw-HTML renderings (toolbar icons, sort icons,
 * formatter/raw cells) use x-ff-html — Alpine's x-html semantics verbatim,
 * executed from bundled JS, which CSP allows (innerHTML from code is not
 * eval). Idempotent per instance; call it for every Alpine the library may
 * drive (the ESM entry does it in setAlpine(), the script-tag entry on
 * alpine:init).
 */
export function registerFFDirectives(alpine) {
  if (!alpine || alpine._fftableDirectives || typeof alpine.directive !== "function") return;
  alpine._fftableDirectives = true;
  alpine.directive("ff-html", (el, { expression }, { effect, evaluateLater }) => {
    const evaluate = evaluateLater(expression);
    effect(
      () => {
        evaluate((value) => {
          if (el.innerHTML === value) return; // x-html semantics: skip identical rebuilds
          alpine.mutateDom(() => {
            Array.from(el.children).forEach((child) => alpine.destroyTree(child));
            el.innerHTML = value != null ? value : "";
            el._x_ignoreSelf = true;
            alpine.initTree(el);
            delete el._x_ignoreSelf;
          });
        });
      },
      { priority: "structural" },
    );
  });
}

export function FFTable(settings) {
  gridsOnPage += 1;
  // Display numbers follow the `locale` option; the framework's global
  // LOCALE stays the fallback so mixed deployments keep working. Absent both,
  // the browser default applies.
  const number = new Intl.NumberFormat(
    settings.locale ?? /** @type {any} */ (globalThis).LOCALE,
    {
      style: "decimal",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    },
  );

  return {
    meta: {
      loading: false,
      saving: false,
      progressiveLoading: false,
      exportOpen: false, // export dropdown visibility (CSP template can't inline x-data)
      colsOpen: false, // column show/hide menu visibility (same)
    },
    state: {
      total: 0,
      count: 0,
      pos: 0,
      lastSelectedIndex: -1,
      rowState: [], // UI state for each row - objects like {selected: boolean, highlighted: boolean, etc.}
      observers: new Set(),
      eventListeners: new Map(),
      cursorIndex: -1, // Track cursor position separately from selection
      pendingOps: [], // staged {oper, pk, data, before, row, index} transactions (see commitChanges)
      reqSeq: 0, // id of the newest dispatched request; older responses are discarded
      stagedSeq: 0, // source of the temporary key a staged add carries until the server assigns one
    },
    params: {
      pos: 0,
      size: 10,
      limit: [],
      sort: [],
      searchable: [],
      filter: [],
      fields: [],
    },

    // settings for the developer to override
    fields: [],
    // Every word the grid shows. Defaults are English (the neutral library
    // language); the `locale` option overlays the matching dictionary from
    // i18n.js, and a page overrides any entry last: captions: { Ok: 'Save' }
    captions: {
        Add: "New", Edit: "Edit", Delete: "Delete", Print: "Print",
        Search: "Search", Filter: "Filter", Apply: "Apply", Clear: "Clear",
        Select: "-- Select --", SelectAll: "Select all", SelectRow: "Select row",
        From: "From", To: "To", Enter: "Enter ",
        Ok: "Save", Cancel: "Cancel", Previous: "Previous", Next: "Next",
        Retry: "Retry", Dismiss: "Dismiss", LoadError: "Failed to load data",
        LoadErrorHint: "An error occurred while loading data", NoData: "No data available",
        Showing: "Showing", Of: "of",
        // Messages of the built-in validation rules. Those with a number take it as an argument.
        Required: "This field is required", InvalidEmail: "Invalid email format",
        InvalidFormat: "Invalid format", FieldsMatch: "Fields must match",
        InvalidValue: "Invalid value", ValidationFailed: "Validation failed",
        MinLength: (n) => `Minimum ${n} characters`, MaxLength: (n) => `Maximum ${n} characters`,
        MinValue: (n) => `Minimum ${n}`, MaxValue: (n) => `Maximum ${n}`,
        ConfirmDelete: "Delete this data?", Discard: "Discard changes?",
        DiscardMessage: "Unsaved changes on this form. Close it?",
        AnErrorOccurred: "An error occurred",
      },
    form: {
      id: "form_" + crypto.randomUUID(),
      modalId: "modal" + crypto.randomUUID(),
      onFirstLoad: null, // runs once, after the first fetch succeeds; populates form data and options
      onShow: null, // before show event
      onSubmitted: null, // after a successful submit
      watch: [], // watch list of select/radio for cascading select purpose, e.g. list of city is depend on province value
    },
    table: {
      id: "table" + crypto.randomUUID(),
      masterId: "", // master table id, for master-slave tables
      onMasterChange: null, // master change handler, returns the wire limit conditions
      onFetched: null, // after every load
      onInit: null, // after the component is initialized
      containerId: "tabCont_" + crypto.randomUUID(),
      addable: true,
      editable: true,
      deletable: true,
      searchBox: true,
      printable: false,
      exportable: false, // CSV, JSON, XLS export dropdown in the toolbar (PHP fork feature)
      selection: "single", // none, single, multiple
      selectionCheckbox: false,
      sorting: "multiple", // single, multiple
      toolbar: [],
      limit: [],
      showToolbar: true,
      showFilter: false,
      sort: [], // initial sorting [{ col: colname, sort: 'asc' }]
      pageSize: DEFAULT_PAGE_SIZE,
      formatter: {},
      sortable: {}, // default true, set this property to false to set unsortable
      noDataMessage: "", // empty → t('table.no_data') supplies the localized text
      noDataDescription: "", // empty → t('table.no_data_description')
      density: "normal", // compact tightens cell padding
      containerClass: "max-h-[60vh]", // extra class on the scroll container; pairs with containerId
      rowClass: "",
      width: "lg", // sm, md, lg, dynamic, full — page width of the table wrapper
      actions: {}, // overrides: add(), edit(data), del(data), csv(rows), json(rows), excel(rows), print(rows)
      deferLoading: false,
      progressiveLoad: false,
      resizable: true, // drag the column edge to resize; double-click resets
      columnsMenu: false, // toolbar menu to show/hide columns
      stateKey: "", // stable localStorage key for the column layout
      transactional: false, // wire grids: stage add/edit/del locally (protocol §4.3 bulk), commit or discard as one transaction
    },

    queryColumns: {}, // field name → wire column (from queryPrefix); built in init
    cols: [], // table columns
    titles: [],
    colWidths: {}, // name → px; empty = auto layout, rendering identical to a page without widths
    paging: [],
    rows: [], // stores the table rows
    sort: [], // of { col, sort } e.g. { col: 'date', sort: 'asc' }

    // Get array of selected row indices for backward compatibility
    get selection() {
      return this.state.rowState
        .map((state, index) => (state.selected ? index : null))
        .filter((index) => index !== null);
    },

    // form
    data: {},
    errors: {},
    formModal: null,
    firstLoadDone: false, // form.onFirstLoad runs once, after the first fetch succeeds

    // initial setup before interaction
    init() {
      // 1. Initialize core settings (captions merge key-by-key; sections merge too)
      let coreField = ["fields", "table", "form", "captions"];
      coreField.forEach((section) => {
        // captions: the locale dictionary sits between the English defaults
        // and user overrides, so settings.captions always wins. settings.locale
        // is read directly — locale itself is assigned after this block.
        if (section === "captions") {
          Object.assign(this[section], messages[settings.locale ?? this.locale]?.captions);
        }
        Object.assign(this[section], settings[section]);
      });
      Object.keys(settings)
        .filter((k) => !coreField.includes(k))
        .forEach((k) => (this[k] = settings[k]));

      // 2. Initialize core data objects
      this.data = {};
      this.errors = {};

      // Initialize row state for UI properties
      this.state.rowState = [];

      // 3. Scroll detection for bottom-of-list loading needs the rendered container:
      //    wired in afterConstruct(), once the DOM carries its id.

      // 4. Handle form primary key
      if (!this.form.pk) {
        // Not guessed from a field named Id: deleting needs the key, and inventing one would offer
        // "Delete" on pages that never asked for it. Said out loud, because the button just vanishes.
        this.table.deletable &&
          console.warn(
            `FFTable: form.pk is not set, so the Delete button stays hidden (table ${this.table.id})`,
          );
        this.table.deletable = false;
      } else if (typeof this.form.pk === "string") {
        this.form.pk = this.form.pk.split(/[\s,\|]+/);
      }

      // 5. Process fields
      this.fields.forEach((f) => {
        if (f.watch) this.form.watch.push(...f.watch);

        if (
          f.type?.match(/select|radio/) &&
          !isFunction(f.formatter) &&
          f.options
        ) {
          f.formatter = (v) =>
            ffOptions(f.options).find((e) => e.value == v)?.label;
        }

        if (f.type?.match(/uploader/)) {
          Object.assign(f, {
            raw: true,
            formatter: (v) =>
              v?.downloadkey
                ? `<a href="/download?downloadkey=${encodeURIComponent(v.downloadkey)}" target="_blank">${escapeHtml(v.name)}</a>`
                : "",
            encoder: (v) => JSON.stringify(v),
            // a row without a file carries "" (or nothing): an empty value is an empty descriptor
            decoder: (v) => (v === "" || v == null ? {} : typeof v === "string" ? JSON.parse(v) : v),
            default: {},
          });
        }

        if (f.formatter) this.table.formatter[f.name] = f.formatter;
        // the field's own sortable wins, then a table.sortable lock, then sortable
        const lock = this.table.sortable[f.name];
        this.table.sortable[f.name] =
          typeof f.sortable === "boolean" ? f.sortable : typeof lock === "boolean" ? lock : true;
        f.visible = typeof f.visible === "boolean" ? f.visible : true;

        const prefix = f.queryPrefix ? `${f.queryPrefix}.` : "";
        this.queryColumns[f.name] = prefix + f.name;

        if (f.searchable) {
          this.params.searchable.push({
            col: prefix + f.name,
            op: f.searchable === true ? "LIKE" : f.searchable, // "LIKE when it names none" (protocol 2.2)
          });
        }

        if (f.filter) {
          // "LIKE" or { op: "BETWEEN" }: a string is the operator
          const { op, facet } = typeof f.filter === "string" ? { op: f.filter } : f.filter;
          this.params.filter.push({
            title: f.title,
            col: prefix + f.name,
            name: f.name,
            op: op || "LIKE",
            value: "",
            facet: !!facet, // checkbox facet of distinct loaded values
          });
        }

        if (f.validation && typeof f.validation === "string") {
          f.validation = f.validation.split("|").reduce((acc, e) => {
            const [key, value] = e.split(":");
            acc[key] = key === "async" ? { url: value } : value;
            return acc;
          }, {});
        }
      });

      // 6. Handle field ordering
      let fwOrder = this.fields.filter((e) => e.order);
      if (fwOrder.length) {
        // the fields without one follow the ordered ones, in config order
        let maxOrder = Math.max(...fwOrder.map((e) => e.order));
        this.fields.filter((e) => !e.order).forEach((e, i) => (e.order = maxOrder + i + 1));
      }

      // 7. Setup form and table columns
      this.form.watch = [...new Set(this.form.watch)];
      // snapshot config defaults for resetState(), then restore the saved
      // layout + state (visibility, widths, pins, filter, search, quick, page)
      // before deriving columns. quick must exist before loadLayout: the
      // restore writes it.
      this.quick = ""; // client-side quick filter input; never sent to the wire
      this.collapsedGroups = new Set(); // session group collapse state (see rowGroups)
      this.expandedNodes = new Set(); // session tree expand state (see rowGroups)
      this.childrenLoaded = new Set(); // node ids whose children arrived from the wire
      this.facets = {}; // wire-mode facet state: field name → checked values (local mode lives in params.filter as IN entries)
      if (this.table.parentKey && this.table.groupBy) {
        console.warn("FFTable: parentKey wins — groupBy is ignored in tree mode");
      }
      if (this.table.transactional && this.table.data) {
        console.warn("FFTable: transactional is wire-only — ignored on local grids");
      }
      this._fieldDefaults = this.fields.map((f) => ({ name: f.name, visible: f.visible, pin: f.pin }));
      if (this.table.stateKey) this.loadLayout();
      this.buildCols();
      this.form.fields = this.fields.filter((e) => !(e.virtual || e.hidden));

      // 8. Setup parameters
      this.params.fields = this.fields
        .filter((e) => !e.virtual)
        .map((e) => (e.queryPrefix ? e.queryPrefix + "." + e.name : e.name));
      // Only a positive integer is a page size: below 1 the grid hangs (pageCount →
      // Infinity and pagination() never ends)
      if (!(Number.isInteger(this.table.pageSize) && this.table.pageSize >= 1)) {
        console.warn(
          `FFTable: pageSize must be ≥ 1, got ${this.table.pageSize} — using ${DEFAULT_PAGE_SIZE}`,
        );
        this.table.pageSize = DEFAULT_PAGE_SIZE;
      }
      this.params.size = this.table.pageSize;
      this.params.limit = this.table.limit;
      // Mirror the configured sort into the editable sort state; the sort index, icon and
      // aria-sort all read this.sort, so without it the initial sort reports "none" until a
      // header is clicked. Copies keep the caller's config array pristine.
      this.sort = this.initialSort();
      this.pruneSort();
      this._wireSort();

      // form.onFirstLoad runs after the first fetch succeeds (see _runFormInitOnce);
      // with deferLoading there is no fetch, so run it immediately.
      if (this.table.deferLoading) this._runFormInitOnce();

      // The URL carries the state of the page's only paged grid, and a reload picks it up again.
      this.urlState = gridsOnPage === 1 && !this.table.progressiveLoad;
      this.urlState && this.readUrl();

      // 9. Initialize form and table
      if (isFunction(this.table.onInit)) {
        this.table.onInit(this.$data);
      }

      // 10. Progressive loading: the observer is attached in afterConstruct() (see 3)

      // 11. Setup cleanup. pagehide fires on navigation and bfcache eviction
      // alike (also on mobile); the legacy unload event is deprecated and
      // Chrome throttles it. A page entering the back/forward cache is only
      // frozen (persisted): it comes back as it was, so its grid stays wired.
      this._onPageHide = (e) => e.persisted || this.cleanup();
      window.addEventListener("pagehide", this._onPageHide);

      // 12. Initial data fetch.
      // Alpine may run init() outside the mounted reactive scope; the async
      // fetch continuation then mutates a non-reactive `this` and the grid
      // never repaints (skeleton stays forever). Defer one microtask and
      // route the first fetch through the mounted component proxy instead.
      if (!this.table.deferLoading) {
        queueMicrotask(() => {
          const root = [...document.querySelectorAll("[data-fftable]")].find((el) => {
            const a = alpine();
            const p = a && a.$data(el);
            return p && p.meta && p.table && p.table.containerId === this.table.containerId;
          });
          const proxy = root ? alpine().$data(root) : this;
          proxy.fetch();
        });
      }
    },

    dispatch(name, detail = {}) {
      window.dispatchEvent(
        new CustomEvent(name, {
          detail,
          bubbles: true,
          // Allows events to pass the shadow DOM barrier.
          composed: true,
          cancelable: true,
        }),
      );
    },

    /**
     * Synchronize row state with actual rows for UI properties
     * Preserves existing UI state when possible
     */
    syncRowState() {
      const currentLength = this.state.rowState.length;
      const newLength = this.rows.length;

      // If rows decreased, trim row state
      if (newLength < currentLength) {
        this.state.rowState = this.state.rowState.slice(0, newLength);
      }
      // If rows increased, add new row state objects
      else if (newLength > currentLength) {
        const newRowStates = Array(newLength - currentLength)
          .fill(null)
          .map(() => ({ selected: false }));
        this.state.rowState.push(...newRowStates);
      }

      // Ensure all row state objects exist and have the selected property
      for (let i = 0; i < newLength; i++) {
        if (!this.state.rowState[i]) {
          this.state.rowState[i] = { selected: false };
        } else if (typeof this.state.rowState[i].selected === "undefined") {
          this.state.rowState[i].selected = false;
        }
      }

      // Keep the cursor on a live row: adopt row 0 on the first fill (an
      // async/server grid starts at -1, making Space/Enter dead keys), clamp
      // when the row set shrinks (filter/fetch), stay at -1 while empty
      this.state.cursorIndex = this.state.cursorIndex < 0
        ? (newLength > 0 ? 0 : -1)
        : Math.min(this.state.cursorIndex, newLength - 1);

      // Tree mode: which nodes provably have children among the loaded rows.
      // Lives here (not in the rowGroups getter) so isBranch works before the
      // template ever read the groups.
      if (this.table.parentKey) {
        const pk = this.form.pk;
        const byId = new Set(this.rows.map((r) => String(r[pk])));
        this._branchIds = new Set(
          this.rows
            .filter((r) => {
              const p = r[this.table.parentKey];
              return p != null && byId.has(String(p));
            })
            .map((r) => String(r[this.table.parentKey])),
        );
      }
    },

    /**
     * Clear all row selections. Selection is keyed by row index, so it must not
     * survive a fetch that replaces the row set (page/sort/filter changes).
     */
    clearSelection(dispatch = true) {
      const hadSelection = this.state.rowState.some((s) => s.selected);
      this.state.rowState.forEach((s) => (s.selected = false));
      this.state.lastSelectedIndex = -1;
      if (hadSelection) {
        this.data = {};
        dispatch &&
          this.dispatch("table-event", {
            event: "deselect",
            table: this.table.id,
          });
      }
    },

    /**
     * Recompute page count and pagination after a local row mutation (add/delete)
     * so the footer and pager don't go stale until the next fetch.
     */
    syncPaging() {
      this.state.count = pageCount(this.state.total, this.params.size);
      this.paging = pagination(this.state.pos + 1, this.state.count);
    },

    /**
     * fetch and populate data using current state
     */
    async fetch(appending = false) {
      if (this.table.data) {
        // search and filter first (protocol 2.1–2.2), then the quick filter
        // (it narrows the whole dataset, so it must run before the page slice)
        const matched = quickMatch(
          localMatch(this.table.data, this.params, this.fields),
          this.quick,
          this.cols,
        );
        const { rows, total, count, pos } = localPage(
          matched,
          this.sort,
          this.params.pos,
          this.params.size,
        );
        this.rows = rows;
        this.syncRowState(); // Sync row state after updating rows
        this.clearSelection(); // Row set replaced — index-keyed selection is stale
        this.state.total = total;
        this.state.count = count;
        // adopt the clamped page so params and UI stay in sync (server branch
        // does the same via pageFromResponse)
        this.state.pos = pos;
        this.params.pos = pos;
        this.paging = pagination(this.currentPage, this.totalPages);
        // a tick later, once the new rows are painted (the grid may be gone by then)
        setTimeout(() => {
          document
            .getElementById(this.table.containerId)
            ?.scroll({ top: 0, left: 0, behavior: "auto" });
        }, 100);
        this._runFormInitOnce();
        isFunction(this.table.onFetched) && this.table.onFetched(this.params);
        this.saveLayout(); // pos/search/quick/filter changed → snapshot
        this.urlState && this.writeUrl();
        return;
      }
      this.meta.loading = true;
      this.meta.error = null;
      // only loadMore appends to a progressive list: every other load starts over
      if (this.table.progressiveLoad && !appending) this.params.pos = 0;
      // Tag this request: only the newest one is allowed to paint the grid, so a
      // slow response can never overwrite the result of a later request.
      const seq = ++this.state.reqSeq;

      try {
        // an answer outside the envelope (no `data`) is not an error: an empty table (protocol 2.3)
        const response = (await fetchData(this.table.url, this._wireParams())) ?? {};
        if (seq !== this.state.reqSeq) return;

        if (response) {
          let rows = decodeRows(response.subset || [], this.fields);
          if (this.table.progressiveLoad) {
            if (appending) {
              // a later page joins the loaded ones (a staged add is already on screen)
              this._rawRows.push(...rows);
              this.rows.push(...this._pipeline(rows, false));
            } else {
              this._paint(rows);
              const { total, count, size } = pageFromResponse(response, this.params.size, 0);
              this.state.total = total;
              this.state.count = count;
              this.params.size = size; // loadMore finds the next page by it
              this.clearSelection(); // Row set replaced — index-keyed selection is stale
            }
            this.syncRowState(); // Sync row state after updating rows
          } else {
            // Normal pagination behavior
            this._paint(rows);
            const { total, count, pos, size } = pageFromResponse(
              response,
              this.params.size,
              this.params.pos,
            );
            this.state.total = total;
            this.state.count = count;
            // Page by the size the adapter applied (it clamps to 1–500)
            this.params.size = size;
            // Adopt the server's clamped position so UI and params stay in
            // sync when the requested page is out of range.
            this.state.pos = pos;
            this.params.pos = this.state.pos;
            this.paging = pagination(this.state.pos + 1, this.state.count);
          }
          this._runFormInitOnce();
          // Called once the grid holds the new rows: a hook totalling a column reads this.rows.
          isFunction(this.table.onFetched) &&
            this.table.onFetched(this.params);
          this.saveLayout(); // pos/search/quick/filter changed → snapshot
          this.urlState && this.writeUrl();
        }
      } catch (error) {
        if (seq !== this.state.reqSeq) return;
        this.meta.error = { message: error?.message || String(error) };
        console.error("Error fetching data:", error);
      } finally {
        // Only the newest request owns the loading flag.
        if (seq === this.state.reqSeq) this.meta.loading = false;
      }
    },

    // Ported from the PHP fork: recover from a failed fetch by clearing the
    // error state and trying again.
    retry() {
      this.meta.error = null;
      this.fetch();
    },

    // Runs form.onFirstLoad exactly once, after the first fetch succeeds; init() calls
    // it immediately instead when deferLoading skips fetching.
    _runFormInitOnce() {
      if (isFunction(this.form.onFirstLoad) && !this.firstLoadDone) {
        this.firstLoadDone = true;
        this.data = this.form.onFirstLoad(this.data);
      }
    },

    /**
     * Setup after FFTable construction
     */
    afterConstruct() {
      this.capturePinWidths();
      let modal = document.getElementById(this.form.modalId);
      if (modal) {
        this.formModal = modal;
      }
      // The container only carries its id once Alpine has rendered it, so its scroll listener
      // and observer belong here: in init() the lookup always came up empty.
      this.fileUpload = this.$refs.fileUpload;
      const container = document.getElementById(this.table.containerId);
      if (container) {
        // RTL script locales: mirror the whole grid unless the page already
        // set a direction on the placeholder.
        const root = container.closest("[data-fftable]");
        if (root && isRtl(this.locale) && !root.hasAttribute("dir")) {
          root.setAttribute("dir", "rtl");
        }
        this.addEventListener(container, "scroll", () => {
          const nearBottom =
            container.scrollHeight - container.scrollTop <=
            container.clientHeight + 100;
          container.setAttribute(
            "data-near-bottom",
            nearBottom ? "true" : "false",
          );
          if (
            nearBottom &&
            this.table.progressiveLoad &&
            !this.meta.loading &&
            !this.meta.progressiveLoading
          ) {
            this.loadMore();
          }
        });
        if (this.table.progressiveLoad) {
          const observer = new IntersectionObserver(
            (entries) => {
              if (entries[0].isIntersecting && !this.meta.progressiveLoading) {
                this.loadMore();
              }
            },
            { threshold: 0.5 },
          );
          observer.observe(container);
          this.addObserver(observer);
        }
      }
    },

    /**
     * Get small number of index order to be displayed in the table
     * @param {string} field - name of the field
     * @returns {string} The small number index order
     */
    sidx(field) {
      return sortIndex(this.sort, field, this.table.sorting);
    },

    // Template-expression helpers exposed on the component scope so Alpine
    // resolves them there first and window globals become unnecessary. The
    // script-tag entry still also exposes them on window for pages that call
    // them in their own markup.
    valuing,
    functioning,
    alpining,
    ffOptions, // the filter panel lists a select field's options through it

    // ---- CSP-safe template helpers --------------------------------------
    // One template serves the standard AND the CSP Alpine build (no fork):
    // the CSP parser rejects optional chaining, `??`, arrows, template
    // literals, regex literals, multi-statement handlers and global
    // references (Math/Object/String/window/document). Every such expression
    // moved here from the template; each mirrors the exact semantics it
    // replaced, including the aria attribute nuances (String() keeps
    // "false" present, bare booleans let Alpine drop the attribute).
    afterConstructLater() {
      this.$nextTick(() => this.afterConstruct());
    },
    get filterPanelClass() {
      return this.table.filter?.width || "xl:w-2/3";
    },
    get filterTwoCols() {
      return this.table.filter?.cols == 2;
    },
    facetLabel(opt) {
      return opt.value === "" ? this.t("table.facet_blank") : (opt.label ?? opt.value);
    },
    // the bare type check — BETWEEN's from/to inputs use it (they live inside
    // an op == 'BETWEEN' branch, so the op guard below must not apply there)
    isTextInputType(field) {
      return ["number", "date", "datetime-local", "email", "month", "password", "tel", "time", "text", "url", "week"].includes(
        this.fprop(field.name)?.type || "text",
      );
    },
    isTextInputField(field) {
      return !field.facet && field.op != "BETWEEN" && this.isTextInputType(field);
    },
    filterInputType(field) {
      return this.fprop(field.name)?.type || "text";
    },
    isSelectFilter(field) {
      return !field.facet && /select|radio|checkboxes/.test(this.fprop(field.name)?.type ?? "");
    },
    isBooleanFilter(field) {
      return !field.facet && /checkbox/.test(this.fprop(field.name)?.type ?? "");
    },
    toggleBooleanFilter(index) {
      this.params.filter[index].value = +!this.params.filter[index].value;
      this.goFirstPage();
    },
    get filterHasValue() {
      return this.params.filter.some((f) => f.value || f.value2);
    },
    clearFilterFocus() {
      this.clearFilter();
      document.getElementById("filter_" + this.params.filter[0].col)?.focus();
    },
    get toolbarFirst() {
      return (this.table.toolbar ?? []).filter((e) => e.first_position);
    },
    get toolbarMain() {
      return (this.table.toolbar ?? []).filter((e) => !e.first_position);
    },
    toolbarAdd() {
      if (this.table.actions?.add) this.table.actions.add();
      else this.addForm();
    },
    toolbarEdit() {
      if (this.table.actions?.edit) this.table.actions.edit(this.data);
      else this.editForm();
    },
    toolbarDel() {
      if (this.table.actions?.del) this.table.actions.del(this.data);
      else this.deleteDialog();
    },
    toolbarPrint($event) {
      if (this.table.actions?.print) this.table.actions.print(this.rows);
      else {
        this.markPrinting($event);
        window.print();
      }
    },
    toggleExportMenu() {
      this.meta.exportOpen = !this.meta.exportOpen;
    },
    toggleColsMenu() {
      this.meta.colsOpen = !this.meta.colsOpen;
    },
    exportCsv() {
      if (this.table.actions?.csv) this.table.actions.csv(this.rows);
      else this.saveCsv();
      this.meta.exportOpen = false;
    },
    exportCopySelected() {
      if (this.table.actions?.copySelected) this.table.actions.copySelected(this.getSelectedData());
      else this.copySelected();
      this.meta.exportOpen = false;
    },
    exportExcel() {
      if (this.table.actions?.excel) this.table.actions.excel(this.rows);
      else this.saveExcel();
      this.meta.exportOpen = false;
    },
    exportJson() {
      if (this.table.actions?.json) this.table.actions.json(this.rows);
      else this.saveJson();
      this.meta.exportOpen = false;
    },
    exportCsvSelected() {
      if (this.table.actions?.csvSelected) this.table.actions.csvSelected(this.getSelectedData());
      else this.saveCsvSelected();
      this.meta.exportOpen = false;
    },
    get filterBadgeOn() {
      return this.params.filter.some((f) => f.value || f.value2 || f.blank) || this.facetActiveCount();
    },
    get filterBadgeCount() {
      return this.params.filter.filter((f) => f.value || f.value2 || f.blank).length + this.facetActiveCount();
    },
    get selectionCheckboxOn() {
      return /single|multiple/.test(this.table.selection ?? "") && this.table.selectionCheckbox;
    },
    get tableFixedClass() {
      return Object.keys(this.colWidths).length ? "table-fixed" : "";
    },
    colGroupStyle(key) {
      const w = this.colWidths[key];
      return w ? `width: ${w}px` : undefined;
    },
    // headers follow their column's alignment: number-typed fields and
    // string field.class (ff-num) flush right — function classes need a row
    // and stay off the header
    headerCellClass(col) {
      return {
        "py-1.5": this.table.density == "compact",
        "py-3.5": this.table.density != "compact",
        "sticky z-30": this.pinSide(col),
        "cursor-pointer": this.table.sorting && this.table.sorting != "none" && this.table.sortable[col],
        "text-end": !this.fprop(col).class && this.fprop(col)?.type == "number",
        ...(typeof this.fprop(col).class === "string" ? this.alpining(this.fprop(col).class) : {}),
      };
    },
    colLabel(index, col) {
      return this.titles[index] ?? col;
    },
    resizeAriaValue($el, col) {
      const w = this.colWidths[col];
      return Math.round(w != null ? w : ($el.closest("th")?.offsetWidth ?? 40));
    },
    applyHeaderAttrs($el, col) {
      if (col.attr) Object.keys(col.attr).forEach((e) => $el.setAttribute(e, col.attr[e]));
    },
    skeletonStyle(index) {
      return `width: ${(index * 17) % 41 + 60}%`;
    },
    groupCellClass(col) {
      return {
        "sticky z-10 bg-white": this.pinSide(col),
        "font-semibold": col === this.table.groupBy,
        "text-end": this.fprop(col)?.type == "number",
      };
    },
    groupAriaExpanded(group) {
      return String(!group.collapsed);
    },
    nodeAriaExpanded(row) {
      return String(this.nodeExpanded(row));
    },
    rowAriaSelected(r) {
      return this.table.selection ? !!this.state.rowState[r.idx]?.selected : undefined;
    },
    dataCellClass(r, col, cidx) {
      return {
        "py-2": this.table.density == "compact",
        "py-4": this.table.density != "compact",
        "text-end": !this.fprop(col).class && this.fprop(col)?.type == "number",
        "sticky z-10 bg-white group-hover:bg-ff-subtle": this.pinSide(col),
        "flex items-center gap-1": this.table.parentKey && cidx === 0,
        ...this.alpining(
          this.functioning(this.table.cellClass)(r.idx, cidx, r.row, col),
          this.functioning(this.fprop(col).class)(col[r.row]),
        ),
      };
    },
    cellTooltip(r, col) {
      const v = r.row[col];
      return v && (typeof v === "string" || typeof v === "number") && v.toString().length > 20 ? v : null;
    },
    inlineEditStart(r, col) {
      this.startInlineEdit?.(r.idx, col, r.row);
    },
    inlineEditCommit($event, r, col) {
      this.commitInlineEdit?.($event.target, r.idx, col, r.row);
    },
    inlineEditCancel() {
      this.cancelInlineEdit?.();
    },
    isTextareaField(col) {
      return this.fprop(col)?.type === "textarea";
    },
    inlineInputType(col) {
      return ["number", "email", "date"].includes(this.fprop(col)?.type) ? this.fprop(col).type : "text";
    },
    editingOff(r, col) {
      return !(this.state.editingCell && this.state.editingCell.key === r.idx + ":" + col);
    },
    cellPlain(col) {
      return !this.fprop(col)?.raw;
    },
    cellRaw(col) {
      return !!this.fprop(col)?.raw;
    },
    get emptyColspan() {
      return this.cols.length + (this.selectionCheckboxOn ? 1 : 0);
    },
    footerPlain(row, fcol) {
      return !this.footerCell(row, fcol)?.raw;
    },
    footerRaw(row, fcol) {
      return !!this.footerCell(row, fcol)?.raw;
    },
    footerCellClass(row, fcol) {
      return {
        "py-2": this.table.density == "compact",
        "py-4": this.table.density != "compact",
        ...this.alpining(
          this.functioning(this.footerCell(row, fcol).class)(this.footerCell(row, fcol).value),
        ),
      };
    },
    customHeaderCellClass(col, row) {
      return {
        "py-1.5": this.table.density == "compact",
        "py-3.5": this.table.density != "compact",
        ...this.alpining(this.functioning(col.class)(row[col])),
      };
    },
    get errorMessage() {
      return this.meta.error?.message || this.t("table.error_generic");
    },
    pageClick(p) {
      if (Number.isInteger(p) && this.currentPage != p) this.goToPage(p);
    },

    /**
     * Translate an i18n key with this table's locale (settings.locale).
     * @param {string} key
     * @returns {string}
     */
    t(key) {
      return translate(key, settings.locale);
    },

    /**
     * aria-sort attribute value for a column header
     * @param {string} col - column name
     * @returns {string | undefined} 'ascending', 'descending', 'none', or undefined
     */
    ariaSort(col) {
      return ariaSortValue(
        this.sort,
        col,
        this.table.sorting,
        this.table.sortable,
      );
    },

    /**
     * Primary Key values
     * @returns {Object} The primary key values from current row
     */
    pk() {
      return (
        this.form.pk &&
        this.form.pk.reduce((obj, key) => {
          obj[key] = this.data[key];
          return obj;
        }, {})
      );
    },

    /**
     * Class string for one data row: selection state classes plus the
     * optional table.rowClass result (string, or function called per row).
     * Lives in JS (not the template) so it is unit-testable.
     * @param {number} idx - row index
     * @param {Record<string, any>} row - the row data
     * @returns {string}
     */
    rowClasses(idx, row) {
        // rowClass is a static string or a function of (idx, row); valuing()
        // would return the row index for non-functions, so handle it here.
        const rc = this.table.rowClass;
        const extra = typeof rc === "function"
            ? String(rc(idx, row) ?? "")
            : String(rc ?? "");
        // when rowClass supplies a background it wins over bg-white
        // (merge-base intent); selected rows always keep the accent.
        const base = this.state.rowState[idx]?.selected
            ? "bg-ff-accent-soft border-table-selected"
            : extra
              ? "border-ff-border"
              : "bg-white border-ff-border";
        return extra ? `${base} ${extra}` : base;
    },

    /**
     * Get column definitions
     * @param {string} col - column name
     * @returns {Object} The field property for the given column
     */
    fprop(col) {
      // field property from col name. Called ~5x per cell per reactive tick,
      // so the linear find is cached in a Map built on first use. Field
      // objects are mutated in place after this (formatters, visibility), so
      // the cached references stay current; only replacing this.fields
      // wholesale would stale it, which nothing does after init.
      this.fieldByName ??= new Map(this.fields.map((e) => [e.name, e]));
      return this.fieldByName.get(col) ?? this.fields.find((e) => e.name == col);
    },

    /**
     * Which columns are watching this column
     * @param {string} col - column name
     * @returns {Array} The fields that are watching the given column
     */
    watcher(col) {
      return this.fields.filter((e) => e.watch?.includes(col));
    },

    get currentPage() {
      return this.state.pos + 1;
    },

    get totalPages() {
      return this.state.count;
    },

    get totalRows() {
      return this.state.total;
    },

    get firstDisplayedRow() {
      return number.format(
        firstDisplayed(this.params.size, this.state.pos, this.state.total),
      );
    },

    get lastDisplayedRow() {
      return number.format(
        lastDisplayed(
          this.params.size,
          this.state.pos,
          this.state.count,
          this.state.total,
        ),
      );
    },

    get totalDisplayedRow() {
      return number.format(this.totalRows);
    },

    /**
     * Sorting icon to be displayed in table header
     * @param {string} field - field name
     * @returns {string} The SVG icon element
     */
    getSortIcon(field) {
      const icons = {
        none: `<svg class="ml-1 w-3 h-3" fill="currentColor" viewBox="0 0 320 512">
  <path d="M27.66 224h264.7c24.6 0 36.89-29.78 19.54-47.12l-132.3-136.8c-5.406-5.406-12.47-8.107-19.53-8.107c-7.055 0-14.09 2.701-19.45 8.107L8.119 176.9C-9.229 194.2 3.055 224 27.66 224zM292.3 288H27.66c-24.6 0-36.89 29.77-19.54 47.12l132.5 136.8C145.9 477.3 152.1 480 160 480c7.053 0 14.12-2.703 19.53-8.109l132.3-136.8C329.2 317.8 316.9 288 292.3 288z"/>
</svg>`,
        asc: `<svg class="ml-1 w-3 h-3" fill="currentColor" viewBox="0 0 320 512">
  <path d="M27.66 224h264.7c24.6 0 36.89-29.78 19.54-47.12l-132.3-136.8c-5.406-5.406-12.47-8.107-19.53-8.107c-7.055 0-14.09 2.701-19.45 8.107L8.119 176.9C-9.229 194.2 3.055 224 27.66 224z"/>
</svg>`,
        desc: `<svg class="ml-1 w-3 h-3" fill="currentColor" viewBox="0 0 320 512">
  <path d="M292.3 288H27.66c-24.6 0-36.89 29.77-19.54 47.12l132.5 136.8C145.9 477.3 152.1 480 160 480c7.053 0 14.12-2.703 19.53-8.109l132.3-136.8C329.2 317.8 316.9 288 292.3 288z"/>
</svg>`,
      };
      let icon = "none";
      let row = this.sort.filter((e) => e.col == field)[0];
      icon = row ? row.sort : "none";
      return icons[icon];
    },

    // the configured initial sort, by field: a col may come written as its
    // query-prefixed wire name, and is mapped back to the field it names
    initialSort() {
      return this.table.sort.map((e) => ({
        ...e,
        col: Object.keys(this.queryColumns).find((name) => this.queryColumns[name] === e.col) ?? e.col,
      }));
    },

    // the wire wants query-prefixed names, exactly as a header click writes them
    _wireSort() {
      this.params.sort = this.sort.map((e) => ({
        ...e,
        col: this.queryColumns[e.col] ?? e.col,
      }));
    },

    // the wire wants what the person typed, trimmed (protocol 2.1): a blank
    // value is an inactive entry there, exactly as it is in local mode
    _wireParams() {
      const trim = (v) => (typeof v === "string" ? v.trim() : v);
      return {
        ...this.params,
        search: trim(this.params.search),
        filter: (this.params.filter ?? []).map((e) => ({ ...e, value: trim(e.value), value2: trim(e.value2) })),
      };
    },

    // toggle the sort state between 'null', 'asc' and 'desc'; shift+click
    // stacks the column into a multi-column sort regardless of the mode
    toggleSortColumn(col, multi = false) {
      this.sort = toggleSort(this.sort, col, multi ? "multiple" : this.table.sorting);
    },

    goFirstPage() {
      this.params.pos = 0;
      this.fetch();
    },

    goNextPage() {
      if (this.currentPage < this.totalPages) {
        this.params.pos = this.state.pos + 1;
        this.fetch();
      }
    },

    goPrevPage() {
      if (this.state.pos) {
        this.params.pos = this.state.pos - 1;
        this.fetch();
      }
    },

    goToPage(page) {
      if (page > 0 && page <= this.totalPages) {
        this.params.pos = page - 1;
        this.fetch();
      }
    },

    /**
     * The URL carries the page, sort, search and filter values (pos, q, sort=col:dir, f_<field>,
     * f2_<field>); other query parameters belong to the page and stay. Only the page's single
     * grid does this: one URL could not say which grid's state it holds.
     */
    readUrl() {
      const query = new URLSearchParams(location.search);
      // The URL wins over stateKey-restored values, but only for values it
      // actually carries — an absent param must not wipe what was restored.
      // Grids without a stateKey start at the same defaults as before, so a
      // bare reload still opens page 1.
      const pos = Number(query.get("pos"));
      // a hand-edited URL names a page only with a non-negative integer (same rule as a saved layout)
      if (Number.isInteger(pos) && pos >= 0) this.params.pos = pos;
      const q = query.get("q");
      if (q !== null) this.params.search = q;
      const sorts = query
        .getAll("sort")
        .map((entry) => {
          const [col, sort] = entry.split(":");
          return { col, sort: sort === "desc" ? "desc" : "asc" };
        })
        // A bookmark outlives a rename or a hidden column: unknown names would make the
        // server reject the whole list, hidden ones would sort invisibly.
        .filter(
          ({ col }) =>
            this.fields.some((field) => field.name === col) && this.cols.includes(col),
        );
      if (sorts.length) {
        this.sort = sorts;
        this._wireSort();
      }
      query.forEach((value, key) => {
        const prefix = key.startsWith("f2_") ? "f2_" : key.startsWith("f_") ? "f_" : null;
        const filter =
          prefix && this.params.filter.find((e) => e.name === key.slice(prefix.length));
        if (filter && prefix === "f2_") filter.value2 = value;
        else if (filter) filter.value = value;
        // a bookmarked facet list only matches through IN (same guard as loadLayout)
        if (filter?.facet && filter.value !== "") filter.op = "IN";
      });
    },

    writeUrl() {
      const query = new URLSearchParams(location.search);
      [...query.keys()]
        .filter((key) => ["pos", "q", "sort"].includes(key) || /^f2?_/.test(key))
        .forEach((key) => query.delete(key));
      if (this.params.pos) query.set("pos", this.params.pos);
      if (this.params.search) query.set("q", this.params.search);
      this.sort.forEach((s) => query.append("sort", `${s.col}:${s.sort}`));
      this.params.filter.forEach((f) => {
        if (f.value) query.set(`f_${f.name}`, f.value);
        if (f.value2) query.set(`f2_${f.name}`, f.value2);
      });
      const search = query.toString();
      history.replaceState(
        history.state, // a router's own state must survive the grid's bookmark
        "",
        `${location.pathname}${search ? "?" + search : ""}${location.hash}`,
      );
    },

    // Column layout: visibility + widths derive from fields (buildCols); with
    // table.stateKey set they persist under fftable.layout.<key>.

    buildCols() {
      // filter() hands back a fresh array, so sort() never touches the config
      // (toSorted would read better, but needs Safari 16)
      const visible = this.fields
        .filter((e) => e.visible && !e.hidden)
        // pin is a sort band: lefts first, then the rest, then rights — pinned
        // columns end up contiguous at the edges without mutating order
        .sort((a, b) => this.pinBand(a) - this.pinBand(b) || a.order - b.order);
      this.cols = visible.map((e) => e.name);
      this.titles = visible.map((e) => e.title);
      this.pruneSort();
    },

    pinBand(e) {
      return e.pin === "left" ? 0 : e.pin === "right" ? 2 : 1;
    },

    pruneSort() {
      // an invisible column must not silently order the rows
      this.sort = this.sort.filter((s) => this.cols.includes(s.col));
    },

    get menuFields() {
      // init fills order for every field when any field sets one, so this
      // comparator is a no-op sort otherwise
      return this.fields
        .filter((e) => !e.hidden)
        .sort(
          (a, b) => this.pinBand(a) - this.pinBand(b) || (a.order ?? 0) - (b.order ?? 0),
        );
    },

    toggleColumn(name) {
      const field = this.fields.find((e) => e.name === name);
      if (!field) return;
      // a grid with zero columns is a broken page, not a feature
      if (field.visible && this.cols.length <= 1) return;
      field.visible = !field.visible;
      this.buildCols();
      this.saveLayout();
    },

    showAllColumns() {
      this.meta.colsOpen = false;
      this.fields.forEach((e) => {
        if (!e.hidden) e.visible = true;
      });
      this.buildCols();
      this.saveLayout();
    },

    loadLayout() {
      let raw;
      try {
        raw = localStorage.getItem("fftable.layout." + this.table.stateKey);
      } catch {
        return; // privacy mode / disabled storage: no layout
      }
      if (!raw) return;
      try {
        const saved = JSON.parse(raw);
        if (saved.v !== 1) return; // a future or foreign schema is ignored wholesale
        // the saved layout is the source of truth for visibility: a column
        // absent from `hidden` is visible, even when the config shipped it
        // with visible: false — otherwise a user's show toggle would vanish
        // on every reload. A saved layout outlives a rename: unknown names
        // in `hidden` simply match nothing.
        const savedHidden = new Set(saved.hidden ?? []);
        for (const field of this.fields) {
          if (field.hidden) continue;
          field.visible = !savedHidden.has(field.name);
        }
        for (const [name, width] of Object.entries(saved.widths ?? {})) {
          if (this.fields.some((e) => e.name === name) && Number(width) > 0) {
            this.colWidths[name] = Number(width);
          }
        }
        for (const [name, side] of Object.entries(saved.pins ?? {})) {
          const field = this.fields.find((e) => e.name === name);
          if (field && !field.hidden && (side === "left" || side === "right")) {
            field.pin = side;
          }
        }
        // remember what the user filtered, searched and paged. Filter values
        // merge onto the config-defined panel entries, so a saved name that no
        // longer exists cannot resurrect itself. A URL bookmark (readUrl, later
        // in init) still wins for pos/search/sort on the page's primary grid.
        const st = saved.state ?? {};
        const p = Number(st.pos);
        if (Number.isInteger(p) && p >= 0) this.params.pos = p;
        if (typeof st.search === "string") this.params.search = st.search;
        // only restore when the input exists — an invisible filter is one the
        // user can neither see nor clear
        if (typeof st.quick === "string" && this.table.quickFilter) this.quick = st.quick;
        for (const entry of Array.isArray(st.filter) ? st.filter : []) {
          const target = this.params.filter.find((e) => e.name === entry.name);
          if (target) {
            target.value = String(entry.value ?? "");
            target.value2 = String(entry.value2 ?? "");
            target.blank = target.facet === true && entry.blank === true;
            // a facet entry is a pipe-joined IN list; restore the op that makes
            // localMatch treat it as one
            if (target.facet && (target.value !== "" || target.blank)) target.op = "IN";
          }
        }
        // wire-mode facets probe
        if (st.facets && typeof st.facets === "object" && !Array.isArray(st.facets)) {
          const facetNames = new Set(this.params.filter.filter((e) => e.facet).map((e) => e.name));
          for (const [name, values] of Object.entries(st.facets)) {
            if (facetNames.has(name) && Array.isArray(values) && values.every((v) => typeof v === "string")) {
              this.facets[name] = values;
            }
          }
        }
      } catch {
        // corrupted entry behaves like no saved layout
      }
    },

    saveLayout() {
      if (!this.table.stateKey) return;
      const hidden = this.fields.filter((e) => !e.hidden && !e.visible).map((e) => e.name);
      const pins = {};
      for (const e of this.fields) {
        if (!e.hidden && e.pin) pins[e.name] = e.pin;
      }
      // only panel entries the user actually filled are worth persisting
      const state = {
        pos: this.state.pos ?? 0,
        search: String(this.params.search ?? ""),
        quick: String(this.quick ?? ""),
        filter: (this.params.filter ?? [])
          .filter(
            (e) => String(e.value ?? "").trim() !== "" || String(e.value2 ?? "").trim() !== "" || e.blank === true,
          )
          .map(({ name, value, value2, blank }) => ({
            name,
            value: String(value ?? ""),
            value2: String(value2 ?? ""),
            ...(blank ? { blank: true } : {}),
          })),
        facets: this.table.data
          ? undefined // local mode persists through its IN filter entries
          : Object.keys(this.facets ?? {}).length
            ? { ...this.facets }
            : undefined,
      };
      try {
        localStorage.setItem(
          "fftable.layout." + this.table.stateKey,
          JSON.stringify({ v: 1, widths: this.colWidths, hidden, pins, state }),
        );
      } catch {
        // quota exceeded: layout just does not persist
      }
    },

    // Clear the saved layout + state (if any) and restore config defaults.
    resetState() {
      if (this.table.stateKey) {
        try {
          localStorage.removeItem("fftable.layout." + this.table.stateKey);
        } catch {
          // blocked storage: the in-memory reset below still applies
        }
      }
      for (const d of this._fieldDefaults ?? []) {
        const field = this.fields.find((e) => e.name === d.name);
        if (field) {
          field.visible = d.visible;
          field.pin = d.pin;
        }
      }
      this.colWidths = {};
      this.quick = "";
      this.facets = {};
      this.params.search = "";
      for (const entry of this.params.filter) {
        entry.value = "";
        entry.value2 = "";
        entry.blank = false;
      }
      this.sort = this.initialSort();
      this.pruneSort();
      this._wireSort();
      this.params.pos = 0;
      this.buildCols();
      this.fetch();
    },

    captureWidths() {
      // auto → fixed layout: capture the rendered widths so the flip is
      // visually a no-op
      document
        .querySelectorAll(`#${this.table.containerId} th[data-col]`)
        .forEach((th) => {
          if (th.offsetWidth > 0) this.colWidths[th.dataset.col] = th.offsetWidth;
        });
    },

    // pinned columns need px widths; called from afterConstruct, where the DOM
    // is already rendered ($nextTick in the template), and from cyclePin — a
    // saved layout can predate a column, leaving its width undefined
    capturePinWidths() {
      if (!this.hasLeftPin && !this.hasRightPin) return;
      const missing =
        this.cols.some((c) => this.pinSide(c) && this.colWidths[c] == null) ||
        (this.hasLeftPin && this.selectionColumn && this.colWidths.__selection == null);
      if (missing) this.captureWidths();
    },

    startColumnResize(event, col) {
      if (event.button !== 0) return;
      event.preventDefault();
      // no width yet (fresh grid, or a saved layout that predates this column):
      // start from the rendered width, never from 0
      if (this.colWidths[col] == null) this.captureWidths();
      const startX = event.clientX;
      const startWidth = this.colWidths[col] ?? 0;
      const dir = isRtl(this.locale) ? -1 : 1;
      const move = (e) => {
        // mouse released outside the window: stop instead of sticking to the cursor
        if (!e.buttons) {
          up();
          return;
        }
        this.colWidths[col] = Math.min(800, Math.max(40, startWidth + dir * (e.clientX - startX)));
      };
      const up = () => {
        window.removeEventListener("mousemove", move);
        window.removeEventListener("mouseup", up);
        this.saveLayout();
      };
      window.addEventListener("mousemove", move);
      window.addEventListener("mouseup", up);
    },

    resetColumnWidth(col) {
      delete this.colWidths[col];
      this.saveLayout();
    },

    // ---- pinned columns ----------------------------------------------------
    // sticky cells need contiguous runs at the edges: pin is applied as a sort
    // band in buildCols, so offsets just sum the widths inside the run.

    get selectionColumn() {
      return !!(this.table.selection?.match(/single|multiple/) && this.table.selectionCheckbox);
    },

    get hasLeftPin() {
      return this.cols.some((c) => this.pinSide(c) === "left");
    },

    get hasRightPin() {
      return this.cols.some((c) => this.pinSide(c) === "right");
    },

    pinSide(col) {
      if (col === "__selection") return this.hasLeftPin ? "left" : "";
      return this.fields.find((e) => e.name === col)?.pin || "";
    },

    cyclePin(field) {
      field.pin = field.pin === "left" ? "right" : field.pin === "right" ? "" : "left";
      this.buildCols();
      this.capturePinWidths();
      this.saveLayout();
    },

    // sticky inset plus the seam shadow on the block's inner edge; "" when unpinned
    pinStyle(col) {
      const side = this.pinSide(col);
      if (!side) return "";
      // the selection column is the first column: nothing sits before it
      if (col === "__selection") return "inset-inline-start: 0px";
      const widths = this.colWidths;
      const cols = this.cols;
      let px = 0;
      if (side === "left") {
        for (const c of cols) {
          if (c === col) break;
          if (this.pinSide(c) === "left") px += widths[c] ?? 0;
        }
        // the selection column sits before every data column and pins implicitly
        if (this.selectionColumn) px += widths.__selection ?? 0;
      } else {
        let after = false;
        for (const c of cols) {
          if (c === col) after = true;
          else if (after && this.pinSide(c) === "right") px += widths[c] ?? 0;
        }
      }
      const at = cols.indexOf(col);
      const lastLeft =
        side === "left" && (at === -1 || !cols.slice(at + 1).some((c) => this.pinSide(c) === "left"));
      const firstRight =
        side === "right" && !cols.slice(0, Math.max(at, 0)).some((c) => this.pinSide(c) === "right");
      let style = side === "left" ? `inset-inline-start: ${px}px` : `inset-inline-end: ${px}px`;
      if (lastLeft || firstRight) {
        const dir = isRtl(this.locale) ? -1 : 1;
        const dx = side === "left" ? dir * 4 : dir * -4;
        style += `; box-shadow: ${dx}px 0 8px -4px rgba(0,0,0,0.15)`;
      }
      return style;
    },

    resizeColumnByKey(event, col) {
      const step = { ArrowLeft: -8, ArrowRight: 8 }[event.key];
      if (!step) return;
      event.preventDefault();
      if (this.colWidths[col] == null) this.captureWidths();
      this.colWidths[col] = Math.min(
        800,
        Math.max(40, (this.colWidths[col] ?? 0) + step * (isRtl(this.locale) ? -1 : 1)),
      );
      this.saveLayout();
    },

    /**
     * Clear filter and reload
     */
    clearFilter() {
      // Inputs are bound with x-model to params.filter, so clearing the params is what
      // clears the DOM — and it can no longer wipe another table's filter boxes.
      this.params.filter.forEach((e) => {
        e.value = "";
        e.value2 = "";
        e.blank = false;
      });
      this.facets = {}; // wire-mode facet state; the fetch below re-applies (now empty) filters
      this.goFirstPage();
    },

    doSearch() {
      this.params.pos = 0;
      this.fetch();
    },

    // quick filter input: local mode re-runs the pipeline (it narrows the whole
    // dataset, so paging resets), server mode re-filters the loaded page without
    // a round trip
    applyQuickFilter() {
      if (this.table.data) {
        this.params.pos = 0;
        this.fetch();
        return;
      }
      this._paint(this._rawRows ?? []);
      this.saveLayout();
    },

    /**
     * The wire pipeline onto the screen. `rows` are the unfiltered rows as
     * fetched — remembered as `_rawRows`, the source a later quick-filter
     * keystroke repaints from. this.rows is always a fresh array: a write keeps
     * the two in step separately (see _setRow), so they must never alias.
     */
    _paint(rows) {
      this._rawRows = rows;
      this.rows = this._pipeline(rows);
      this.syncRowState(); // Row set replaced — index-keyed selection is stale
      this.clearSelection();
    },

    // staged ops, facets, quick filter — in that order
    _pipeline(rows, appendAdds = true) {
      return [...quickMatch(this.applyFacets(this.mergePending(rows, appendAdds)), this.quick, this.cols)];
    },

    // ---- Set filter (facet checkboxes in the filter panel) ---------------
    // One feature, two honest modes: local grids filter the full dataset
    // through a params.filter IN entry (localMatch already implements IN);
    // wire grids narrow the loaded page client-side — the entry never goes out.
    // "(blank)" rides as a flag beside the list: null and "" cannot be a pipe-joined value.

    // the currently checked values for one facet column, regardless of mode
    facetState(name) {
      if (this.table.data) {
        const entry = this.params.filter.find((e) => e.name === name);
        return entry ? [...(entry.blank ? [""] : []), ...String(entry.value || "").split("|").filter(Boolean)] : [];
      }
      return this.facets[name] ?? [];
    },

    // distinct values with self-excluding counts: how many loaded rows each
    // value would gain if checked, given everything else already filtering
    facetValues(name) {
      let universe;
      if (this.table.data) {
        const params = { ...this.params, filter: this.params.filter.filter((e) => !(e.facet && e.name === name)) };
        universe = localMatch(this.table.data, params, this.fields);
      } else {
        const entries = Object.entries(this.facets)
          .filter(([k]) => k !== name)
          .map(([k, v]) => ({ name: k, op: "IN", value: v.join("|"), blank: v.includes("") }));
        universe = quickMatch(localMatch(this._rawRows ?? [], { filter: entries }, this.fields), this.quick, this.cols);
      }
      const counts = new Map();
      universe.forEach((r) => {
        const key = String(r[name] ?? "");
        // a pipe-joined IN list cannot carry a value that itself contains a pipe
        if (key.includes("|")) return;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      });
      // a field with options labels its facet entries (Label#value pairs) —
      // the panel shows "Active 5", not the stored "active 5"
      const field = this.fields.find((e) => e.name === name);
      const options = field?.options ? ffOptions(field.options) : null;
      return [...counts.entries()]
        .map(([value, count]) => ({
          value,
          count,
          ...(options ? { label: options.find((e) => e.value == value)?.label ?? value } : {}),
        }))
        .sort((a, b) => (a.label ?? a.value).localeCompare(b.label ?? b.value));
    },

    facetActiveCount() {
      return Object.values(this.facets ?? {}).filter((v) => v.length > 0).length;
    },

    // replace a facet's checked values — an empty list clears it — and re-apply
    setFacet(name, values) {
      if (this.table.data) {
        const entry = this.params.filter.find((e) => e.name === name);
        if (!entry) return;
        entry.op = "IN"; // facet columns always match through IN; field op is ignored
        entry.value = values.filter((v) => v !== "").join("|"); // an empty list = inactive, per protocol 2.1
        entry.blank = values.includes("");
      } else if (values.length) {
        this.facets[name] = values;
      } else {
        delete this.facets[name];
      }
      this.saveLayout();
      if (this.table.data) this.goFirstPage();
      else this.applyQuickFilter(); // page-local: re-apply without a round trip
    },

    toggleFacet(name, value) {
      const current = this.facetState(name);
      const next = current.includes(String(value))
        ? current.filter((v) => v !== String(value))
        : [...current, String(value)];
      this.setFacet(name, next);
    },

    // a group's identity: the \u0000 sentinel keeps null/undefined from merging
    // with a literal "null" string
    groupKey(row, col) {
      return row[col] == null ? "\u0000" : String(row[col]);
    },

    // Grouping is a pure render layer over this.rows: selection, keyboard and
    // export keep their index semantics untouched. Group order is
    // first-appearance; members keep the flat (sorted) order.
    get rowGroups() {
      if (this.table.parentKey) return this.treeEntries();
      const flat = this.rows.map((row, idx) => ({ row, idx }));
      const col = this.table.groupBy;
      if (!col) return [{ value: null, key: "", rows: flat, count: flat.length, sums: {}, collapsed: false }];
      const order = [];
      const byValue = new Map();
      this.rows.forEach((row, idx) => {
        const key = this.groupKey(row, col);
        if (!byValue.has(key)) {
          byValue.set(key, { value: row[col], key, rows: [] });
          order.push(byValue.get(key));
        }
        byValue.get(key).rows.push({ row, idx });
      });
      return order.map((group) => {
        const collapsed = this.collapsedGroups.has(group.key);
        return {
          ...group,
          count: group.rows.length,
          sums: this.groupSums(group.rows.map((r) => r.row)),
          collapsed,
          rows: collapsed ? [] : group.rows,
        };
      });
    },

    // per-column sums over a group's members; a column that is not purely
    // numeric gets no sum (a blank cell, not a misleading 0)
    groupSums(members) {
      const sums = {};
      if (!members.length) return sums;
      for (const col of this.cols) {
        if (col === this.table.groupBy) continue;
        // null, "" and booleans are not numbers: Number() would make them 0 and 1
        const nums = members.map((row) => {
          const v = row[col];
          return typeof v === "number" || (typeof v === "string" && v.trim() !== "") ? Number(v) : NaN;
        });
        if (nums.every(Number.isFinite)) sums[col] = nums.reduce((a, b) => a + b, 0);
      }
      return sums;
    },

    toggleGroup(key) {
      if (this.collapsedGroups.has(key)) this.collapsedGroups.delete(key);
      else this.collapsedGroups.add(key);
    },

    // ---- Tree data (table.parentKey) -------------------------------------
    // Same contract as grouping: a render layer over the flat this.rows.
    // Each visible node becomes a singleton group-shape entry so the grouped
    // template renders it unchanged; depth drives the chevron indent.

    treeEntries() {
      const pk = this.form.pk;
      const parentKey = this.table.parentKey;
      const byId = new Map(this.rows.map((row) => [String(row[pk]), row]));
      const childrenOf = new Map();
      this.rows.forEach((row, idx) => {
        const p = row[parentKey];
        if (p == null || !byId.has(String(p))) return; // root or orphan → root level
        const key = String(p);
        if (!childrenOf.has(key)) childrenOf.set(key, []);
        childrenOf.get(key).push({ row, idx });
      });
      const out = [];
      const walk = (entries, depth) => {
        for (const entry of entries) {
          const key = String(entry.row[pk]);
          out.push({ value: null, key, rows: [entry], count: 1, sums: {}, collapsed: false, depth });
          if (this.expandedNodes.has(key) && childrenOf.has(key)) walk(childrenOf.get(key), depth + 1);
        }
      };
      walk(
        this.rows
          .map((row, idx) => ({ row, idx }))
          .filter(({ row }) => {
            const p = row[parentKey];
            return p == null || !byId.has(String(p));
          }),
        0,
      );
      return out;
    },

    nodeId(row) {
      return String(row[this.form.pk]);
    },

    // show the expand chevron when we know children exist locally, or in wire
    // mode when children were never fetched (optimistic; empty answer → leaf)
    isBranch(row) {
      const key = this.nodeId(row);
      return this._branchIds?.has(key) || (!this.table.data && !this.childrenLoaded.has(key));
    },

    nodeExpanded(row) {
      return this.expandedNodes.has(this.nodeId(row));
    },

    toggleNode(id) {
      const key = String(id);
      if (this.expandedNodes.has(key)) {
        this.expandedNodes.delete(key);
        return;
      }
      // wire mode: first expansion fetches children through the existing
      // protocol — a filter condition on the parent column, nothing new
      if (!this.childrenLoaded.has(key) && !this.table.data && this.table.url) {
        return this.loadChildren(id); // promise: callers can await the merge
      }
      this.expandedNodes.add(key);
    },

    async loadChildren(id) {
        const seq = this.state.reqSeq; // a page change or a newer request supersedes this one
      try {
        const col = this.queryColumns[this.table.parentKey] ?? this.table.parentKey;
        const wire = this._wireParams();
        const payload = {
          ...wire,
          pos: 0,
          // one shot: a node's children are not paged inside the tree, so ask
          // for the protocol's documented adapter clamp instead of pageSize
          // (30 default would silently truncate large sub-trees)
          size: 500,
          filter: [...(wire.filter || []), { col, op: "=", value: id }],
        };
        const response = await fetchData(this.table.url, payload);
        const rows = decodeRows(response?.subset || [], this.fields);
        // protocol 2: adapters clamp a page to 500 rows, so a larger node arrives cut
        if (Number(response?.total) > rows.length) {
          console.warn(`FFTable: node "${id}" has ${response.total} children; ${rows.length} arrived (adapters clamp a page to 500 rows).`);
        }
        if (seq !== this.state.reqSeq) return; // its node left the page meanwhile
        // children join the loaded rows through the same pipeline (a staged add is already on screen)
        this._rawRows?.push(...rows);
        this.rows.push(...this._pipeline(rows, false));
        this.childrenLoaded.add(String(id));
        this.expandedNodes.add(String(id));
        this.syncRowState();
      } catch (err) {
        popupError(err?.message || err); // node stays collapsed and unloaded; retry is safe
      }
    },

    // a row inside a collapsed group or under a collapsed tree ancestor is
    // not rendered; arrows must skip it
    isRowHidden(index) {
      const row = this.rows[index];
      if (!row) return false;
      if (this.table.parentKey) {
        const pk = this.form.pk;
        const byId = new Map(this.rows.map((r) => [String(r[pk]), r]));
        const seen = new Set();
        for (let p = row[this.table.parentKey]; p != null && byId.has(String(p)); ) {
          // a parent cycle has no root, so none of its rows is ever rendered
          if (seen.has(String(p))) return true;
          seen.add(String(p));
          if (!this.expandedNodes.has(String(p))) return true;
          p = byId.get(String(p))[this.table.parentKey];
        }
        return false;
      }
      const col = this.table.groupBy;
      if (!col) return false;
      return this.collapsedGroups.has(this.groupKey(row, col));
    },

    stepCursor(dir) {
      let index = this.state.cursorIndex + dir;
      while (index >= 0 && index < this.rows.length && this.isRowHidden(index)) index += dir;
      this.moveCursor(index);
    },

    // the whole header sorts, as in every grid; the resize grip keeps its own
    // gesture, and a column that cannot sort stays inert
    headerClick(event, col) {
      if (!this.table.sorting || this.table.sorting === "none" || !this.table.sortable[col]) return;
      if (event?.target?.closest?.('[role="slider"]')) return;
      this.doSort(event, col);
    },

    doSort(event, col) {
      this.toggleSortColumn(col, event?.shiftKey);
      this._wireSort();
      this.params.pos = 0;
      this.fetch();
    },

    /** Select every live row between two indices, inclusive. */
    _selectRange(from, to) {
      const start = Math.min(from, to);
      const end = Math.max(from, to);
      for (let i = start; i <= end; i++) {
        if (this.state.rowState[i]) {
          this.state.rowState[i].selected = true;
        }
      }
    },

    /**
     * Core selection logic - handles all selection behaviors
     * @param {number} index - The row index
     * @param {object} options - Selection options
     * @param {boolean} options.isToggle - Whether this is a toggle operation
     * @param {boolean} options.isRange - Whether to perform range selection
     * @param {boolean} options.clearOthers - Whether to clear other selections
     * @param {boolean} options.dispatch - Whether to dispatch events
     */
    _performSelection(
      index,
      {
        isToggle = false,
        isRange = false,
        clearOthers = false,
        dispatch = true,
      } = {},
    ) {
      if (
        !this.table.selection ||
        this.table.selection === "none" ||
        !this.state.rowState[index]
      )
        return;

      const rowState = this.state.rowState[index];

      if (this.table.selection === "single") {
        // Single selection: clear all others and select this one (or deselect if already selected and toggling)
        if (isToggle && rowState.selected) {
          rowState.selected = false;
        } else {
          this.state.rowState.forEach((s) => (s.selected = false));
          rowState.selected = true;
        }
      } else if (this.table.selection === "multiple") {
        if (
          isRange &&
          this.state.lastSelectedIndex !== -1 &&
          this.state.lastSelectedIndex !== index
        ) {
          this._selectRange(this.state.lastSelectedIndex, index);
        } else if (isToggle) {
          // Toggle selection
          rowState.selected = !rowState.selected;
        } else if (clearOthers) {
          // Clear all and select this one, or deselect if only this one selected
          const selectedCount = this.state.rowState.filter(
            (s) => s.selected,
          ).length;
          if (selectedCount === 1 && rowState.selected) {
            rowState.selected = false;
          } else {
            this.state.rowState.forEach((s) => (s.selected = false));
            rowState.selected = true;
          }
        } else {
          // Default: just select this row (preserve others)
          rowState.selected = true;
        }
      }

      // Update tracking and dispatch events
      this.state.lastSelectedIndex = rowState.selected ? index : -1;
      this.updateSelectionData(dispatch);
    },

    doSelect(index, event = null, dispatch = true) {
      if (this.table.selection === "single") {
        // For single selection: toggle if clicking same row without Ctrl/Cmd
        const isAlreadySelected = this.state.rowState[index]?.selected;
        const shouldToggle =
          event?.ctrlKey ||
          (!event?.shiftKey &&
            !event?.ctrlKey &&
            !event?.metaKey &&
            isAlreadySelected);

        this._performSelection(index, {
          isToggle: shouldToggle,
          dispatch,
        });
      } else if (this.table.selection === "multiple") {
        this._performSelection(index, {
          isRange: event?.shiftKey,
          isToggle: event?.ctrlKey || event?.metaKey,
          clearOthers: !event?.shiftKey && !event?.ctrlKey && !event?.metaKey,
          dispatch,
        });
      }
    },

    /**
     * Handle row click event - differentiates between checkbox clicks and row clicks
     * @param {Event} event - The click event
     * @param {number} index - The row index
     */
    handleRowClick(event, index) {
      // If the click came from a checkbox or input, ignore it (let the checkbox handle it)
      if (
        event.target.matches(
          'input[type="checkbox"], input, select, textarea, button, a',
        )
      ) {
        return;
      }

      // Normal row click behavior
      this.moveCursor(index);
      this.doSelect(index, event);
    },

    /**
     * Update selection data and dispatch events based on current shadow row state
     * @param {boolean} dispatch - Whether to dispatch events
     */
    updateSelectionData(dispatch = true) {
      const selectedIndexes = this.selection;
      if (selectedIndexes.length) {
        const lastSelectedIndex = selectedIndexes[selectedIndexes.length - 1];
        this.data = { ...this.rows[lastSelectedIndex] };
        dispatch &&
          this.dispatch("table-event", {
            event: "select",
            table: this.table.id,
            data: this.data,
            selectedIndexes,
          });
      } else {
        dispatch &&
          this.dispatch("table-event", {
            event: "deselect",
            table: this.table.id,
          });
        this.data = {};
      }
    },

    /**
     * Handle checkbox change event for x-model binding
     * @param {number} index - The row index
     */
    handleCheckboxChange(index, event) {
      if (
        !this.table.selection ||
        this.table.selection === "none" ||
        !this.state.rowState[index]
      )
        return;

      const rowState = this.state.rowState[index];

      if (this.table.selection === "single") {
        if (rowState.selected) {
          this.state.rowState.forEach((s, i) => {
            if (i !== index) s.selected = false;
          });
        }
      } else if (this.table.selection === "multiple") {
        // Read actual checkbox state from DOM event (source of truth)
        const newState = event ? event.target.checked : !rowState.selected;
        rowState.selected = newState;

        // A range is Shift+click, the same as on the row itself; a plain click toggles one box.
        if (
          newState &&
          event?.shiftKey &&
          this.state.lastSelectedIndex !== -1 &&
          this.state.lastSelectedIndex !== index
        ) {
          this._selectRange(this.state.lastSelectedIndex, index);
        }
      }

      this.state.lastSelectedIndex = rowState.selected ? index : -1;
      this.updateSelectionData();
    },

    toggleSelect() {
      const selectedCount = this.state.rowState.filter(
        (state) => state.selected,
      ).length;
      const shouldSelectAll = selectedCount < this.rows.length;

      // Toggle all row states
      this.state.rowState.forEach((state) => {
        state.selected = shouldSelectAll;
      });

      // Sync this.data and notify listeners so select-all behaves like a normal selection
      this.state.lastSelectedIndex = -1;
      this.updateSelectionData();
    },

    // Progressive loading
    async loadMore() {
      if (this.meta.loading || !this.table.progressiveLoad) return;

      // counted on the unfiltered rows: a quick filter may have thinned this.rows
      const currentPage = Math.floor((this._rawRows ?? this.rows).length / this.params.size);
      if (currentPage >= this.state.count) return;

      this.meta.progressiveLoading = true;
      this.params.pos = currentPage;

      try {
        await this.fetch(true);
      } finally {
        this.meta.progressiveLoading = false;
      }
    },

    // Memory management
    addObserver(observer) {
      this.state.observers.add(observer);
    },

    addEventListener(element, event, handler) {
      const wrappedHandler = handler.bind(this);
      element.addEventListener(event, wrappedHandler);

      const listeners = this.state.eventListeners.get(element) || new Map();
      const handlers = listeners.get(event) || new Set();
      handlers.add(wrappedHandler);
      listeners.set(event, handlers);
      this.state.eventListeners.set(element, listeners);
    },

    cleanup() {
      if (this.state.cleaned) return; // pagehide + unmount may both call this
      this.state.cleaned = true;
      gridsOnPage = Math.max(0, gridsOnPage - 1); // keep the urlState gate honest across remounts
      window.removeEventListener("pagehide", this._onPageHide);
      // a response still in flight belongs to a grid that is gone: it must not
      // paint, persist a layout, or rewrite the URL of whatever page is current
      this.state.reqSeq++;

      // Cleanup observers
      this.state.observers.forEach((observer) => observer.disconnect());
      this.state.observers.clear();

      // Cleanup event listeners
      this.state.eventListeners.forEach((listeners, element) => {
        listeners.forEach((handlers, event) => {
          handlers.forEach((handler) => {
            element.removeEventListener(event, handler);
          });
        });
      });
      this.state.eventListeners.clear();

      // Clear selection state
      this.state.rowState = [];
      this.state.lastSelectedIndex = -1;
    },

    // Validation rules. Regular functions: validateField hands each rule the grid as `this`,
    // which is where the captions (and the data a `matches` rule compares with) live.
    validationRules: {
      required: function (value) {
        return (
          (value !== null && value !== undefined && value !== "") || this.captions.Required
        );
      },
      email: function (value) {
        return (
          !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || this.captions.InvalidEmail
        );
      },
      minLength: function (value, min) {
        return !value || value.length >= min || this.captions.MinLength(min);
      },
      maxLength: function (value, max) {
        return !value || value.length <= max || this.captions.MaxLength(max);
      },
      min: function (value, min) {
        return !value || Number(value) >= min || this.captions.MinValue(min);
      },
      max: function (value, max) {
        return !value || Number(value) <= max || this.captions.MaxValue(max);
      },
      pattern: function (value, pattern) {
        return !value || new RegExp(pattern).test(value) || this.captions.InvalidFormat;
      },
      matches: function (value, field) {
        return value === this.data[field] || this.captions.FieldsMatch;
      },
      // No "custom" here: validateField runs a page's own function in its own branch below.
    },

    async validateField(field, value) {
      if (!field.validation) return true;

      const errors = [];
      const asyncValidations = [];

      // Process all validation rules
      for (const [rule, config] of Object.entries(field.validation)) {
        // Handle async validation
        if (rule === "async") {
          asyncValidations.push(this.validateFieldAsync(field, value));
          continue;
        }

        // Handle built-in rules
        if (this.validationRules[rule]) {
          const ruleConfig = typeof config === "object" ? config.value : config;
          const message =
            typeof config === "object" ? config.message : undefined;

          const result = this.validationRules[rule].call(this, value, ruleConfig);
          if (result !== true) {
            errors.push(message || result);
          }
          continue;
        }

        // Handle custom validation
        if (rule === "custom") {
          const result = config(value);
          if (result !== true) {
            errors.push(typeof result === "string" ? result : this.captions.InvalidValue);
          }
        }
      }

      // If there are sync errors, return early
      if (errors.length) {
        this.errors[field.name] = errors.join(", ");
        return false;
      }

      // If there are async validations, wait for them
      if (asyncValidations.length > 0) {
        try {
          const results = await Promise.all(asyncValidations);
          if (results.some((result) => !result)) {
            return false;
          }
        } catch (error) {
          this.errors[field.name] = this.captions.ValidationFailed;
          return false;
        }
      }

      // Clear errors if all validations pass
      delete this.errors[field.name];
      return true;
    },

    async validateFieldAsync(field, value) {
      if (!field.validation?.async) return true;

      try {
        const response = await fetchData(field.validation.async.url, {
          field: field.name,
          value,
        });

        if (!response.valid) {
          this.errors[field.name] = response.message || this.captions.InvalidValue;
          return false;
        }

        delete this.errors[field.name];
        return true;
      } catch (error) {
        this.errors[field.name] = this.captions.ValidationFailed;
        return false;
      }
    },

    async validateForm() {
      // Clear all previous errors
      this.errors = {};

      // Validate all fields in parallel
      const validations = this.fields.map((field) =>
        this.validateField(field, this.data[field.name]),
      );

      try {
        const results = await Promise.all(validations);
        return results.every((result) => result);
      } catch (error) {
        return false;
      }
    },

    /**
     * Open Add form
     */
    async addForm() {
      this.data = {};
      this.fields.forEach((f) => (this.data[f.name] = f.default ?? ""));
      this.errors = {};
      this.form.oper = "add";

      // Use custom addFormModal if configured, otherwise use default formModal
      const modal = this.activeModal();
      modal.showModal();

      // Focus first input in the active modal
      const modalBody =
        modal.querySelector('#modal-body, .modal-body, [class*="body"]') || modal;
      modalBody?.querySelector("input")?.focus();

      isFunction(this.form.onShow) &&
        (this.data = await this.form.onShow(
          this.data,
          this.form.oper,
          this.params.filter,
        ));
      this.syncFormInputs(modal, "add");
      this.form.snapshot = JSON.stringify(this.data); // what cancelForm() compares against
    },

    /**
     * Open Edit form
     */
    async editForm() {
      if (!this.selection.length) return;
      this.errors = {};
      this.form.oper = "edit";

      // Use custom editFormModal if configured, otherwise use default formModal
      const modal = this.activeModal();
      modal.showModal();

      // Focus first input in the active modal
      const modalBody =
        modal.querySelector('#modal-body, .modal-body, [class*="body"]') || modal;
      modalBody?.querySelector("input")?.focus();

      this.fields.forEach((f) => {
        // an empty or unparsable date stays as it is: dayjs(undefined) is "now"
        // and dayjs(null) formats as "Invalid Date" — either would be posted on save
        if (f.type != "date" && f.type != "datetime-local") return;
        const value = this.data[f.name];
        const d = dayjs(value);
        if (value == null || value === "" || !d.isValid()) return;
        this.data[f.name] = d.format(f.type == "date" ? "YYYY-MM-DD" : "YYYY-MM-DDTHH:mm");
      });
      isFunction(this.form.onShow) &&
        (this.data = await this.form.onShow(
          this.data,
          this.form.oper,
          this.params.filter,
        ));
      this.syncFormInputs(modal, "edit");
      this.form.snapshot = JSON.stringify(this.data); // what cancelForm() compares against
    },

    /**
     * Open Delete dialog
     */
    deleteDialog() {
      if (!this.selection.length) return;
      const pk = this.pk();
      // The popup renders its message as HTML (error texts carry <br>), so the
      // row's own words are escaped here.
      const delDisplay = escapeHtml(
        isFunction(this.form.deleteDisplay)
          ? this.form.deleteDisplay(this.data)
          : Object.values(pk).join(", "),
      );
      const { Delete, ConfirmDelete } = this.captions;
      this.confirmPopup(Delete, `${ConfirmDelete} ${delDisplay}`, () => {
        this.form.oper = "del";
        this.validate();
      });
    },

    /** A confirm popup in the grid's own words. onOk runs once the popup has closed. */
    confirmPopup(title, message, onOk) {
      showPopup({
        title,
        message,
        type: "confirm",
        buttons: [
          {
            title: "Ok",
            type: "ok",
            onclick() {
              this.close();
              onOk();
            },
          },
          {
            title: this.captions.Cancel,
            type: "cancel",
            onclick() {
              this.close();
            },
          },
        ],
      });
    },

    /**
     * The modal element hosting the current add/edit form.
     * Form fields must be looked up *inside* it: several grids can be rendered on
     * one page, so a global query would hit another table's form.
     */
    activeModal() {
      const modalId =
        this.form.oper === "add" && this.form.addFormModal
          ? this.form.addFormModal
          : this.form.oper === "edit" && this.form.editFormModal
            ? this.form.editFormModal
            : null;

      return modalId ? document.getElementById(modalId) : this.formModal;
    },

    closeForm() {
      this.activeModal()?.close();
    },

    /** Esc: a form nothing was typed into closes at once; typed input is asked about first. */
    cancelForm() {
      if (JSON.stringify(this.data) === this.form.snapshot) return this.closeForm();
      const { Discard, DiscardMessage } = this.captions;
      this.confirmPopup(Discard, DiscardMessage, () => this.closeForm());
    },

    /** Puts the cursor on the first field an error names, so the message is not missed. */
    focusFirstError() {
      const name = Object.keys(this.errors)[0];
      this.activeModal()?.querySelector(`[name="form_${name}"]`)?.focus();
    },
    /**
     * Apply data-driven state to the rendered form: initOptions for select/autocomplete,
     * and checkbox checked state (Alpine does not sync it through x-model). Shared by add/edit.
     */
    syncFormInputs(modal, oper) {
      this.fields
        .filter(
          (e) =>
            e.type?.match(/select|autocomplete/) && isFunction(e.initOptions),
        )
        .forEach((e) => e.initOptions(this.data, oper));
      this.fields
        .filter((e) => e.type == "checkbox")
        .forEach((e) => {
          const checkbox = modal.querySelector(`[name="form_${e.name}"]`);
          if (checkbox) checkbox.checked = Boolean(this.data[e.name]);
        });
    },
    /**
     * Validate data before submission
     */
    async validate() {
      // One request at a time: a click arriving while the form is being validated or saved
      // is ignored, and the flag only clears once that request has settled.
      if (this.meta.saving) return;
      // an edit or delete acts on the selected row. A refetch while the form was
      // open clears that selection (it is index-keyed): the saved row must not
      // land on rows[undefined], nor may a delete take row 0 off the screen.
      const idx = this.selection[0];
      if (this.form.oper !== "add" && idx == null) {
        popupError("The row this form acts on is no longer on screen — nothing was sent");
        return;
      }
      this.meta.saving = true;
      try {
        if (this.form.oper !== "del" && !(await this.validateForm())) {
          this.focusFirstError();
          return;
        }

        let requestData = null;
        const hasFileField = this.fields.some((field) => field.type === "file");
        isFunction(this.form.preSubmit) &&
          (this.data = await this.form.preSubmit(this.data, this.form.oper));
        if (hasFileField) {
          let formData = new FormData();
          this.fields
            .filter((f) => !f.virtual)
            .forEach((field) => {
              if (field.type === "file") {
                let files = Array.isArray(this.data[field.name])
                  ? this.data[field.name]
                  : [this.data[field.name]];
                files.forEach((file, i) => {
                  formData.append(
                    field.name + (files.length > 1 ? "#" + i : ""),
                    file,
                    file.name,
                  );
                });
              } else {
                let value = isFunction(field.encoder)
                  ? field.encoder(this.data[field.name], field.name, this.data)
                  : (this.data[field.name] ?? "");
                formData.append(`data[${field.name}]`, value);
              }
            });
          formData.append("oper", this.form.oper);
          requestData = formData;
        } else {
          let dataObject = {};
          this.fields
            .filter((f) => !f.virtual)
            .forEach((field) => {
              let value = isFunction(field.encoder)
                ? field.encoder(this.data[field.name], field.name, this.data)
                : (this.data[field.name] ?? "");
              dataObject[field.name] = value;
            });
          requestData = {
            oper: this.form.oper,
            data: dataObject,
            csrf: this.form?.csrf,
          };
        }

        // Transactional grids stage the op locally (protocol §4.3): the row
        // updates on screen now, the wire post waits for commitChanges().
        if (this.table.transactional && !this.table.data) {
          this.stageFormOp(requestData);
          return;
        }
        const response = await fetchData(
          this.form.url,
          requestData,
          !hasFileField,
          this.form?.csrf,
        );
        let row = response;
        // del answers {"success":true} with no row (protocol 4.2) — nothing to decode
        if (row) decodeRows([row], this.fields);
        // clear file input
        document
          .querySelectorAll("#" + this.form.id + ' [type="file"]')
          .forEach((el) => (el.value = ""));
        switch (this.form.oper) {
          case "add":
            this.rows.unshift(row);
            this._rawRows?.unshift(row); // the quick filter repaints from the unfiltered rows
            // Add new row state at the beginning
            this.state.rowState.unshift({ selected: false });
            // Update selections by shifting indices
            if (this.selection.length) {
              this.data = { ...this.rows[this.selection[0]] };
            }
            isFunction(this.form.onSubmitted) &&
              (await this.form.onSubmitted(row, this.form.oper));
            this.state.total++;
            this.syncPaging();
            if (this.form.continousInsert) {
              this.addForm();
              return; // don't close form
            }
            break;
          case "edit":
            this._setRow(idx, row);
            // Row state remains the same since we're just updating the data, not the selection.
            // A copy, not the row itself: the form edits this object in place, and a cancelled
            // edit must not change what the grid shows.
            this.data = { ...row };
            if (isFunction(this.form.onSubmitted)) {
              // a returned row replaces the form's data; nothing returned leaves it on the saved row
              const returned = await this.form.onSubmitted(row, this.form.oper);
              if (returned) this.data = returned;
            }
            break;
          case "del": {
            const raw = this._rawRows?.indexOf(this.rows[idx]) ?? -1;
            this.removeRowAt(idx);
            if (raw >= 0) this._rawRows.splice(raw, 1);
            // Update data to next selected row if any, otherwise clear
            const remainingSelections = this.selection;
            this.data = remainingSelections.length ? { ...this.rows[remainingSelections[0]] } : {};
            break;
          }
          default:
            break;
        }
        // Close the appropriate modal based on current operation
        this.closeForm();
      } catch (err) {
        // Handle error object with message and errors properties
        const errorObj =
          typeof err === "object" && err !== null
            ? err
            : { message: err, errors: null };
        const message =
          errorObj.message || err || this.captions.AnErrorOccurred;

        // Set validation errors if available
        if (errorObj.errors && typeof errorObj.errors === "object") {
          this.errors = errorObj.errors;
        } else {
          this.errors = {};
        }

        // A message already written under its field needs no popup on top of it.
        const shownInline = Object.keys(this.errors).some((name) =>
          (this.form.fields ?? this.fields).some((field) => field.name === name),
        );
        if (typeof message === "string" && !shownInline) {
          showPopup({ message: message, type: "error" });
        }
        this.focusFirstError();
      } finally {
        this.meta.saving = false;
      }
    },
    // Uploader
    deleteUrl: "",
    uploadUrl: "",
    fileUpload: null,
    uploadProcess(description, callback, other) {
      if (!this.uploadUrl) {
        popupError("Uploader is not initialized");
        return;
      }
      this.fileUpload.click();
      this.fileUpload.setAttribute("data-description", description);
      this.fileUpload.setAttribute("data-callback", callback);
      if (other) this.fileUpload.setAttribute("data-other", other);
    },
    /** The hidden input's change handler: POST the file to uploadUrl. */
    uploadFile(event) {
      const input = event.target;
      const section = input.dataset.description;
      const file = input.files?.[0];
      if (!file || !section) return;
      const data = new FormData();
      data.append("file", file);
      data.append("section", section);
      const other = input.dataset.other;
      if (other) data.append("other", other);
      // fetchData already unwraps the §2.3 envelope: the resolved value is
      // the uploaded file descriptor ({name, downloadkey}).
      fetchData(this.uploadUrl, data, false, this.form?.csrf)
        .then((res) => this.UploadCallback(res, section))
        .catch((err) => popupError(err?.message || err));
    },
    /**
     * Persist the current form data immediately (used by upload/delete auto-save in edit mode).
     * Sends the same request shape as validate() so the server sees oper + csrf.
     */
    async autoSave() {
      if (this.form.oper !== "edit") return;
      const dataObject = {};
      this.fields
        .filter((f) => !f.virtual)
        .forEach((field) => {
          dataObject[field.name] = isFunction(field.encoder)
            ? field.encoder(this.data[field.name], field.name, this.data)
            : (this.data[field.name] ?? "");
        });
      try {
        const row = await fetchData(
          this.form.url,
          { oper: this.form.oper, data: dataObject, csrf: this.form?.csrf },
          true,
          this.form?.csrf,
        );
        const idx = this.selection[0];
        if (idx != null && this.rows[idx]) {
          decodeRows([row], this.fields);
          this._setRow(idx, row);
          this.data = { ...row }; // a copy: the form keeps editing this object
        }
      } catch (err) {
        popupError(err?.message || err);
      }
    },
    // ---- Transactions (protocol §4.3): stage add/edit/del, commit as one
    // atomic bulk post. Wire-only; local grids already commit by definition.

    /** Row identity: every configured PK column must match (string-equal). */
    pkMatches(row, pk) {
      return Object.entries(pk ?? {}).every(
        ([k, v]) => String(row?.[k]) === String(v),
      );
    },

    /**
     * A saved row replaces the one at `idx` on screen and in the unfiltered
     * rows (`_rawRows`): the two diverge once a filter is active, and the
     * quick filter repaints from the latter.
     */
    _setRow(idx, row) {
      const raw = this._rawRows?.indexOf(this.rows[idx]) ?? -1;
      this.rows[idx] = row;
      if (raw >= 0) this._rawRows[raw] = row;
    },

    /** Remove one row (and its rowState slot) from the flat view. */
    removeRowAt(i) {
      this.rows.splice(i, 1);
      this.state.rowState.splice(i, 1);
      this.state.total--;
      this.syncPaging();
    },

    /**
     * Re-apply uncommitted ops to freshly fetched rows. The server does not
     * know about staged ops yet, so any refetch (sort/page/filter/search)
     * must not wipe them off the screen.
     * @param {any[]} rows
     * @param {boolean} [appendAdds=true] - false when the rows join the loaded
     *   ones (a later page, tree children): a staged add is already on screen
     */
    mergePending(rows, appendAdds = true) {
      const ops = this.state.pendingOps ?? [];
      if (!ops.length) return rows;
      let out = rows.filter(
        (r) => !ops.some((o) => o.oper === "del" && this.pkMatches(r, o.pk)),
      );
      for (const op of ops) {
        if (op.oper === "edit") {
          const row = out.find((r) => this.pkMatches(r, op.pk));
          if (row) Object.assign(row, op.data);
        } else if (op.oper === "add" && appendAdds) {
          // staged adds never come back from the server; append once per fetch
          if (!out.includes(op.row)) out.push({ ...op.row, ...op.data });
        }
      }
      return out;
    },

    /**
     * Apply one staged op to the local rows and remember how to undo it.
     * `before`/`row`/`index` capture exactly what the post-success branch
     * of validate() mutates, so staging looks identical on screen.
     * @param {{ oper: string, data: any }} requestData - the §4 payload validate() built
     */
    stageFormOp(requestData) {
      const oper = requestData.oper;
      const data = requestData.data ?? {};
      if (oper === "add") {
        // __temp rides on the row itself (not just op.pk) so mergePending
        // copies keep the identity matchable across refetches. Its own
        // counter: reqSeq is the sequence that discards stale responses.
        const seq = ++this.state.stagedSeq;
        const row = { ...data, __temp: seq };
        this.rows.unshift(row);
        this.state.rowState.unshift({ selected: false });
        this.state.total++;
        this.syncPaging();
        this.state.pendingOps.push({
          oper,
          pk: { __temp: seq },
          data,
          before: null,
          row,
        });
        if (this.form.continousInsert) {
          this.addForm();
          return; // don't close form
        }
        this.closeForm();
        return;
      }
      const idx = this.selection[0];
      if (idx == null || !this.rows[idx]) return;
      // A staged add's PK is server-assigned only at commit; editing or
      // deleting such a row must fold into the staged add, not fork a second
      // op the server cannot match (empty PK).
      const stagedAdd = this.state.pendingOps.find(
        (o) => o.oper === "add" && (o.row === this.rows[idx] || this.pkMatches(this.rows[idx], o.pk)),
      );
      if (oper === "del" && stagedAdd) {
        const i = this.rows.findIndex(
          (r) => r === stagedAdd.row || this.pkMatches(r, stagedAdd.pk),
        );
        if (i >= 0) this.removeRowAt(i);
        this.state.pendingOps.splice(this.state.pendingOps.indexOf(stagedAdd), 1);
        this.data = {};
        return;
      }
      const pk = {};
      (this.form.pk ?? []).forEach((k) => (pk[k] = this.rows[idx][k]));
      if (oper === "edit" && stagedAdd) {
        Object.assign(stagedAdd.data, data); // the add posts the newest values
        Object.assign(this.rows[idx], data); // the on-screen copy follows the edit
        this.data = { ...this.rows[idx] };
        this.closeForm();
        return;
      }
      if (oper === "edit") {
        const before = { ...this.rows[idx] };
        Object.assign(this.rows[idx], data);
        this.data = { ...this.rows[idx] };
        this.state.pendingOps.push({ oper, pk, data, before, row: this.rows[idx] });
        this.closeForm();
      } else if (oper === "del") {
        const before = { ...this.rows[idx] };
        this.removeRowAt(idx);
        this.data = this.selection.length ? { ...this.rows[this.selection[0]] } : {};
        this.state.pendingOps.push({ oper, pk, data: { ...pk }, before, index: idx });
      }
    },

    /**
     * Stage one op from an app-owned editor (e.g. a Pro inline-edit hook).
     * The caller owns the on-screen mutation; this only records the op for
     * commitChanges()/undoChange(). Same shape commitChanges() posts.
     * @param {{ oper: "add" | "edit" | "del", pk: object, data: object, before?: object }} op
     */
    stageOp(op) {
      if (!op || !["add", "edit", "del"].includes(op.oper)) return;
      this.state.pendingOps.push({ ...op, row: op.row ?? null });
    },

    /** Pop the newest staged op and revert its on-screen effect. */
    undoChange() {
      const op = this.state.pendingOps.pop();
      if (!op) return;
      if (op.oper === "add") {
        const i = this.rows.findIndex((r) => r === op.row || this.pkMatches(r, op.pk));
        if (i >= 0) this.removeRowAt(i);
      } else if (op.oper === "edit") {
        const row =
          this.rows.find((r) => this.pkMatches(r, op.pk)) ?? op.row;
        if (row && op.before) Object.assign(row, op.before);
      } else if (op.oper === "del" && op.before) {
        const i = Math.min(op.index ?? this.rows.length, this.rows.length);
        this.rows.splice(i, 0, op.before);
        this.state.rowState.splice(i, 0, { selected: false });
        this.state.total++;
        this.syncPaging();
      }
    },

    /**
     * POST all staged ops as one §4.3 bulk transaction. On success the pending
     * list clears before the refresh fetch, so the refetch shows committed
     * server truth. On failure the ops stay staged and the first failing op's
     * field errors land in this.errors (same contract as the form post).
     */
    async commitChanges() {
      const ops = this.state.pendingOps;
      if (this.meta.saving || !ops.length) return;
      this.meta.saving = true;
      try {
        await fetchData(
          this.form.url,
          {
            oper: "bulk",
            ops: ops.map(({ oper, pk, data }) => ({
              oper,
              data: oper === "del" ? { ...pk } : { ...data },
            })),
            csrf: this.form?.csrf,
          },
          true,
          this.form?.csrf,
        );
        this.state.pendingOps = []; // the refresh below must show committed truth
        await this.fetch();
      } catch (err) {
        const errorObj =
          typeof err === "object" && err !== null
            ? err
            : { message: err, errors: null };
        // per-op errors arrive keyed by op index ({"2": {qty: "min 1"}})
        const first = Object.values(errorObj.errors ?? {}).find(
          (e) => e && typeof e === "object",
        );
        this.errors = first ? { ...first } : {};
        const shownInline = Object.keys(this.errors).some((name) =>
          (this.form.fields ?? this.fields).some((field) => field.name === name),
        );
        if (!shownInline) popupError(errorObj.message || errorObj);
      } finally {
        this.meta.saving = false;
      }
    },

    /** Drop every staged op and refetch server truth. */
    discardChanges() {
      this.state.pendingOps = [];
      this.fetch();
    },

    UploadCallback(data, section) {
      this.data[section] = data;
      // Immediate save data if edit mode, as it's likely have valid data, thus pass validation
      if (this.form.oper === "edit") this.autoSave();
      this.fileUpload.value = null;
    },
    DeleteFile(section) {
      if (!this.deleteUrl) {
        popupError("Uploader is not initialized");
        return;
      }
      const secVal = this.data[section];
      secVal.downloadkey &&
        // the dialog renders its message as HTML: a file name is data
        popupDialog("Delete file", `Delete file "${escapeHtml(secVal.name)}"?`, async () => {
          try {
            await fetchData(
              this.deleteUrl,
              { downloadkey: secVal.downloadkey },
              true,
              this.form?.csrf,
            );
          } catch (err) {
            popupError(err?.message || err);
            return;
          }
          this.data[section] = {};
          // Immediate save data if edit mode, as it's likely have valid data, thus pass validation
          if (this.form.oper === "edit") await this.autoSave();
        });
    },
    /**
     * Setter for table footer. This method will search an element which
     * has `name` property = `prop`, and set `value` property with `newValue`.
     */
    setFooterVal(prop, newValue) {
      this.table.footerData?.forEach((row) => {
        row.every((item) => {
          if (item.name === prop) {
            item.value = newValue;
            return false;
          }
          return true;
        });
      });
    },

    // Footer rows may list only the columns they carry values for; this
    // resolves each rendered column to its cell (or an empty one) so the
    // sticky footer always spans the full table width.
    footerCell(row, name) {
      return row.find((item) => item?.name === name) || {};
    },

    // Export: CSV, JSON, XLS-as-HTML, ported from the PHP fork. The toolbar
    // dropdown (table.exportable) and the table.actions overrides call these.
    /**
     * Print isolation: mark THIS grid's wrapper so the shipped print
     * stylesheet can hide the page around it while the dialog is open
     * (visibility trick, sheet-pinned wrapper). table.actions.print replaces
     * the whole flow and never calls this; afterprint cleans up so a second
     * grid on the page can print on its own.
     */
    markPrinting(event) {
        const scope = event?.target?.closest?.(".printable") ?? document.querySelector(".printable");
        if (!scope) return;
        document.querySelectorAll(".ff-printing").forEach((el) => el.classList.remove("ff-printing"));
        scope.classList.add("ff-printing");
        const clear = () => {
            scope.classList.remove("ff-printing");
            window.removeEventListener("afterprint", clear);
        };
        window.addEventListener("afterprint", clear);
    },

    saveCsv() {
        const csv = toCsv(this.titles, this.cols, this.rows);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
        saveAs(blob, (this.form.object || "Data") + ".csv");
    },

    getSelectedData() {
      return this.selection.map((idx) => this.rows[idx]);
    },

    saveJson() {
      const data = toJson(this.titles, this.cols, this.rows);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
      saveAs(blob, (this.form.object || "Data") + ".json");
    },

    saveCsvSelected() {
      const selectedRows = this.getSelectedData();
      if (!selectedRows.length) return;
      const csv = toCsv(this.titles, this.cols, selectedRows);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      saveAs(blob, (this.form.object || "Data") + "_selected.csv");
    },

    // Selected rows to the clipboard as TSV. The async clipboard API only
    // exists in secure contexts (https, localhost); intranet http deployments
    // fall back to the legacy execCommand path.
    copySelected() {
      const selectedRows = this.getSelectedData();
      if (!selectedRows.length) return;
      const text = toTsv(this.titles, this.cols, selectedRows);
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => this._copyFallback(text));
      } else {
        this._copyFallback(text);
      }
    },

    _copyFallback(text) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    },

    saveExcel() {
      const selected = this.getSelectedData();
      const rows = selected.length ? selected : this.rows;
      const html = toXlsHtml(this.titles, this.cols, rows);
      const blob = new Blob([html], { type: "application/vnd.ms-excel" });
      saveAs(blob, (this.form.object || "Data") + ".xls");
    },

    /**
     * Event handler for "table-event" event
     * @param {object} event - event object
     */
    eventHandler(event) {
      if (event.table === this.table.id) {
        this.table.eventHandler?.(event.event, event.data);
      }
      if (
        event.table === this.table.masterId &&
        isFunction(this.table.onMasterChange)
      ) {
        this.params.limit =
          event.event === "select"
            ? this.table.onMasterChange(event.data)
            : this.table.limit;
        this.params.pos = 0; // another master's rows start on their first page
        this.fetch();
      }
    },

    valueChange(event) {
      if (event.table === this.table.id) {
        this.watcher(event.field).forEach(
          (f) => isFunction(f.triggerChange) && f.triggerChange(this.data),
        );
      }
    },
    // wire pipeline step: narrow the loaded page by the checked facet values
    // (local grids do this inside localMatch via the IN filter entry)
    applyFacets(rows) {
      const entries = Object.entries(this.facets ?? {}).map(([name, values]) => ({
        name,
        op: "IN",
        value: values.join("|"),
        blank: values.includes(""),
      }));
      if (!entries.length) return rows;
      return localMatch(rows, { filter: entries }, this.fields);
    },

    // Scroll management
    moveCursor(index, scrollBehavior = "smooth") {
      if (index < 0 || index >= this.rows.length) return;

      this.state.cursorIndex = index;

      // Ensure the row is visible
      const container = document.getElementById(this.table.containerId);
      const row = container?.querySelector(`tr[data-index="${index}"]`);
      if (container && row) {
        const containerRect = container.getBoundingClientRect();
        const rowRect = row.getBoundingClientRect();

        if (
          rowRect.top < containerRect.top ||
          rowRect.bottom > containerRect.bottom
        ) {
          row.scrollIntoView({ behavior: scrollBehavior, block: "nearest" });
        }

        // Focus the row
        row.focus({ preventScroll: true });
      }
    },

    handleKeyboardShortcut(event) {
      const container = document.getElementById(this.table.containerId);
      if (!container) return;

      switch (event.code) {
        case "Space":
          // Toggle selection of current cursor position
          if (this.state.cursorIndex >= 0) {
            this.doSelect(this.state.cursorIndex, event);
            event.preventDefault();
          }
          // Load more if near bottom
          else if (
            container.getAttribute("data-near-bottom") === "true" &&
            this.table.progressiveLoad &&
            this.rows.length < this.state.total
          ) {
            this.loadMore();
            event.preventDefault();
          }
          break;

        case "Enter":
          // the selection demo promises "Enter selects" — honor it; grids
          // without a selection mode no-op inside doSelect
          if (this.state.cursorIndex >= 0) {
            this.doSelect(this.state.cursorIndex, event);
            event.preventDefault();
          }
          break;

        case "ArrowUp":
          this.stepCursor(-1);
          if (event.shiftKey && this.table.selection) {
            this.doSelect(this.state.cursorIndex, event); // shift = extend range
          }
          event.preventDefault();
          break;

        case "ArrowDown":
          this.stepCursor(1);
          if (event.shiftKey && this.table.selection) {
            this.doSelect(this.state.cursorIndex, event); // shift = extend range
          }
          event.preventDefault();
          break;

        case "PageUp":
          const pageUpIndex = Math.max(
            0,
            this.state.cursorIndex - Math.floor(container.clientHeight / 48),
          );
          this.moveCursor(pageUpIndex);
          event.preventDefault();
          break;

        case "PageDown":
          const pageDownIndex = Math.min(
            this.rows.length - 1,
            this.state.cursorIndex + Math.floor(container.clientHeight / 48),
          );
          this.moveCursor(pageDownIndex);
          event.preventDefault();
          break;

        case "Home":
          if (event.ctrlKey || event.metaKey) this.scrollToTop();
          this.moveCursor(0, "auto");
          if (this.isRowHidden(this.state.cursorIndex)) this.stepCursor(1);
          event.preventDefault();
          break;

        case "End":
          this.moveCursor(this.rows.length - 1, "auto");
          if (this.isRowHidden(this.state.cursorIndex)) this.stepCursor(-1);
          event.preventDefault();
          break;

        case "Escape":
          if (this.table.selection) {
            this.clearSelection();
            event.preventDefault();
          }
          break;

        case "KeyA":
          if (
            (event.ctrlKey || event.metaKey) &&
            this.table.selection === "multiple"
          ) {
            // Select all rows using toggle logic
            this.toggleSelect();
            event.preventDefault();
          }
          break;
      }
    },
    scrollToTop() {
      const container = document.getElementById(this.table.containerId);
      if (container) {
        container.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
  };
}

