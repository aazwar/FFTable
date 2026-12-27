# Feature reference

Everything FFTable (Core) and FFTable Pro offer, with the knob that controls
each and a runnable example where one exists. Settings live on the object you
pass to `FFTable({...})`; see [settings.md](settings.md) for the full list.

## Data source

| Feature | Knob | Example |
|---|---|---|
| Server-side (protocol §2 — [PROTOCOL.md](../spec/PROTOCOL.md)) | `table.url` | [server-side](../demo/examples/server-side.html) |
| Local data (client search/filter/sort/paging) | `table.data` | [getting-started](../demo/examples/getting-started.html) |
| Master-detail (detail rows scoped by `limit[]`) | `table.masterId`, `table.limit`, `table.onMasterChange` | Pro example (private repo) |
| Deferred first load | `table.deferLoading` | getting-started |

## Columns

| Feature | Knob | Example |
|---|---|---|
| Cell formatting | `column.formatter(value)` | [columns](../demo/examples/columns.html) |
| Status badges | `formatter` returning `.ff-badge-ok / -warn / -err / -mute` | columns |
| Right-aligned numbers | `column.class: "ff-num"` (tabular, `text-end`) | columns |
| Raw HTML cells | `column.raw: true` (link, image) | columns |
| Hide / show columns | `column.hidden`, `column.visible`, toolbar menu `table.columnsMenu` | columns |
| Column resize, persisted | `table.resizable`, `table.stateKey` | columns |
| State persist (layout, filter, search, quick filter, page) | `table.stateKey`, `resetState()` | columns |
| Copy selected rows to clipboard (TSV) | export menu + `actions.copySelected` override | selection-footer |
| Keyboard navigation | arrows/PageUp/Down/Home/End move, Space/Enter select, Shift+arrows extend, Ctrl+A all, Escape clears | selection-footer |
| Accessibility (WCAG 2.2 AA) | labels, roving tabindex, `aria-sort`/`role=grid`, named sort/resize controls, 4.5:1 contrast tokens | built-in |
| Row grouping + per-group sums (client-side, page-local) | `table.groupBy`, `toggleGroup()`; sorting orders members inside their block | grouping |
| Tree data (parent-id; wire-mode children lazy-fetched with a `=` filter — no new wire vocabulary, up to the adapter's 500-row clamp) | `table.parentKey`, `toggleNode()`; siblings sort inside their parent; rows in a parent cycle are not rendered | tree |
| Set filter (checkbox facets with self-excluding counts) | `filter: { facet: true }`; local grids filter the full dataset via IN, wire grids narrow the loaded page client-side. Values containing `\|` are never offered (the IN list is pipe-joined); null and empty values share one "(blank)" option, which selects the rows whose value is null or empty | facets |
| Print stylesheet | `@media print` in `preset.css`: the table relaxes its runtime px columns and fixed layout to fit the sheet, sticky cells drop their positioning and shadows, toolbar/pager/footer/handles hide; a print title row appears when the page names one (`form.printTitle` / `form.object`); button behind `table.printable`. Single unbreakable cell values (long URLs, base64) can still push their column past the sheet | [grouping](../demo/examples/grouping.html) |
| Server-side transactions | `table.transactional` (wire grids): add/edit/del stage locally with per-op undo (`undoChange`, `stageOp` for app hooks), `commitChanges()` posts protocol §4.3 bulk (one atomic server transaction, [PROTOCOL.md](../spec/PROTOCOL.md)), `discardChanges()` drops them; staged ops survive sort/page/search refetches | [transactions](../demo/examples/transactions.html) |
| Per-cell classes | `table.cellClass(idx, cidx, row, col)` | columns (`rowClass` shown) |
| Per-row classes | `table.rowClass(idx, row)` | [selection-footer](../demo/examples/selection-footer.html) |
| Field decoding (wire → cell) | `column.decoder` / `column.encoder` | — |
| Query prefix (joined tables) | `column.queryPrefix` | — |
| Sortable columns | `column.sortable`, `table.sorting: "single" \| "multiple"`; click anywhere on a header — the sort icon is its keyboard target; shift+click stacks columns into a multi-column sort in any mode | every example |

## Toolbar & filters

| Feature | Knob | Example |
|---|---|---|
| Toolbar + search box | `table.showToolbar`, `table.searchBox` | all |
| Quick filter (client-side, any visible column) | `table.quickFilter` | [columns](../demo/examples/columns.html) |
| Filter panel (per-field ops) | `field.searchable: "like" \| "gte" \| …` | selection-footer |
| Export CSV / JSON / XLS | `table.exportable` | [toolbar](../demo/examples/toolbar.html) |
| Custom toolbar buttons | `table.toolbar: [{ title, icon, show, action, first_position }]` | toolbar |
| Action overrides | `table.actions.{add, edit, del, print, csv, excel, json, csvSelected}` | toolbar (log instead of export) |
| Print / Save as PDF | toolbar print button, `form.printTitle` | print via any page (Ctrl+P) |

## Selection & footer

| Feature | Knob | Example |
|---|---|---|
| Row selection | `table.selection: "none" \| "single" \| "multiple"`, `table.selectionCheckbox` | selection-footer |
| Keyboard selection | arrows / space / enter (built in) | selection-footer |
| Footer summary rows | `table.footerData`, `setFooterVal(name, value)` | selection-footer |

## Forms & editing

| Feature | Knob | Example |
|---|---|---|
| **Custom hand-written modal** | `form.addFormModal` / `form.editFormModal` (element ids) | [custom-form](../demo/examples/custom-form.html) |
| **Generated modal (Pro)** | `form.fields`, `form.pk`, `form.url` | Pro example (private repo) |
| Validation rules | `form.fields.{required, email, min, max, …}` + async rules | custom-form |
| Lifecycle hooks | `form.onShow`, `form.onFirstLoad`, `form.onSubmitted`, `table.onInit`, `table.onFetched` | [events](../demo/examples/events.html) |
| Inline cell editing (Pro) | `field.inline: true` | Pro example (private repo) |
| File upload | `uploadUrl` (top level, like `deleteUrl`), `field.type: "uploader"`, `UploadCallback` | Pro example (private repo) |
| Continue-insert mode | `form.continousInsert` | — |

## Look & feel

| Feature | Knob | Example |
|---|---|---|
| Width / density | `table.width`, `table.density` | getting-started |
| Scroll container | `table.containerId`, `table.containerClass` | any page with many rows |
| Mobile cards (Pro) | `table.cards: false` to opt out | shrink any page below 768px |
| Theming | `--color-ff-*` tokens — [theming.md](theming.md) | [theming](../demo/tailwind.html) |
| RTL (Arabic etc.) | automatic from `locale` | [rtl](../demo/rtl.html) |
| Localization | `locale: "en" \| "id" \| "ar" \| "ja" \| "de"` (top level), `captions` override — [i18n.md](i18n.md) | rtl |

## Pro-only summary

Form modal generator, inline editing, mobile cards, print polish, reference
adapters (PDO / Dapper / EF integration) — live in the private repository.
Everything else above ships in the MIT package.
