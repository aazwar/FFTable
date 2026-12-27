# Settings reference

Everything is set on the object returned by `FFTable({...})`. Nothing is
required: the defaults below are what the demo runs with.

```js
FFTable({ fields: [...], locale: "en", table: { ... } })
```

## Top level

| Setting | Default | What it does |
|---|---|---|
| `fields` | `[]` | the columns — see [Field properties](#field-properties) |
| `locale` | browser default | dictionary for the grid's strings — see [Localization](i18n.md) |
| `captions` | `{}` | override the form's words — validation messages, the delete and discard confirms: `captions: { ConfirmDelete: "Delete this record?" }`. The grid's own chrome (toolbar, pager, empty state) is translated through the locale's `table.*` strings instead — see [Localization](i18n.md) |
| `params` | — | the wire parameters (`pos`, `size`, `sort`, `search`, `filter`, …); usually left alone, bound to the UI |

## `table.*`

| Setting | Default | What it does |
|---|---|---|
| `url` | — | backend endpoint answering the [table protocol](../spec/PROTOCOL.md); omit it and set `data` for client-side mode |
| `data` | — | a plain array for fully client-side mode: search, filter, sort and paging run in the browser with the same operator semantics |
| `pageSize` | `30` | rows per page, at least 1 — anything else falls back to the default with a console warning; a wire grid pages by the size the adapter applied after its clamp ([protocol §2.3](../spec/PROTOCOL.md)) |
| `sort` | `[]` | initial sorting, `[{ col, sort: "asc" \| "desc" }]`; `col` is the field name (`queryPrefix` is applied on the wire) |
| `sorting` | `"multiple"` | a clicked column joins the sort after the keys already set, so it only orders the rows tied under them (the number beside the title is its rank); `"single"` keeps one sort column at a time |
| `searchBox` | `true` | show the toolbar search box (searches the fields flagged `searchable`) |
| `exportable` | `false` | show the CSV / JSON / Excel export dropdown |
| `addable`, `editable`, `deletable` | `true` | toolbar/row actions (actions live in the Pro CRUD layer) |
| `selection` | `"single"` | `"none"`, `"single"`, `"multiple"` |
| `selectionCheckbox` | `false` | leading checkbox column for row selection |
| `printable` | `false` | print action |
| `showToolbar` / `showFilter` | `true` / `false` | toolbar and filter-panel visibility |
| `sortable` | `{}` | per-column override, `{ name: false }` to lock a column |
| `formatter` | `{}` | per-column cell formatters, `{ name: (value, name, row) => string }` |
| `noDataMessage`, `noDataDescription` | `""` | empty-state text; empty falls back to the localized strings |
| `density` | `"normal"` | `"compact"` tightens row padding |
| `width` | `"lg"` | page width of the table wrapper: `"sm"`, `"md"`, `"lg"`, `"dynamic"`, `"full"` |
| `containerClass` | `"max-h-[60vh]"` | extra class on the scroll container (pairs with `containerId`) |
| `rowClass` | `""` | extra class per row |
| `cellClass` | `null` | `(rowIndex, colIndex, row, col) => class` per cell |
| `toolbar` | `[]` | extra toolbar buttons, appended after the built-in ones |
| `actions` | `{}` | action overrides: `add()`, `edit(data)`, `del(data)`, `csv(rows)`, `csvSelected(rows)`, `json(rows)`, `excel(rows)`, `print(rows)` |
| `onFetched` | `null` | callback after every load, receives `params` |
| `onInit` | `null` | callback once, when the component is initialized (before any data exists — distinct from the form's `onFirstLoad`) |
| `masterId`, `onMasterChange` | — | master–detail wiring (Pro): set `masterId` to the master's `table.id`; on the master's row `select` the handler receives the selected row and returns wire `limit` conditions, on `deselect` the detail resets to its own `limit` and reloads |
| `deferLoading` | `false` | skip the first fetch until told |
| `progressiveLoad` | `false` | load the next page when the scroll nears the bottom |
| `resizable` | `true` | drag a column's edge to resize (double-click resets; arrow keys on a focused handle). The first resize switches the grid to fixed layout using widths captured from the current render |
| `columnsMenu` | `false` | toolbar menu to show/hide columns; the last visible column cannot be hidden |
| `stateKey` | — | stable localStorage key (`fftable.layout.<key>`): column layout (visibility, widths, pins), filter values, search, quick filter and page survive a reload; `resetState()` clears them and restores config defaults. Needs a stable id — `table.id` is a per-instance random UUID |

**Event naming.** `on<Verb>` fires at or before the moment (`onShow`,
`table.onInit`); `on<Verbed>` fires after it completed (`onFetched`,
`form.onSubmitted`). Before-events are added only when a real need appears —
a missing "before" half is not filled in speculatively.

## Field properties

Each entry of `fields` is one column:

```js
{ name: "amount", title: "Amount", searchable: "gte", filter: { op: "BETWEEN" } }
```

| Property | What it does |
|---|---|
| `name` | the data key; the wire column is `queryPrefix.name` when `queryPrefix` is set |
| `title` | header text |
| `searchable` | include in search; the value is the operator sent (`"like"`, `"eq"`, `"gte"`, …) |
| `filter` | include in the filter panel; `"LIKE"` or `{ op: "BETWEEN" }` picks the input shape |
| `sortable` | `false` disables sorting this column |
| `visible` | `false` starts the column hidden |
| `hidden` | `true` keeps the column out of the table but available to forms and formatters |
| `pin` | `"left"` or `"right"` — freeze the column at that edge; pinned columns sort into a contiguous run there (order within the run follows `order`), `order` itself is never mutated; needs widths, which are captured automatically |
| `decoder` / `encoder` | value transforms around load/save, `(value, name, row) => value` |
| `order` | explicit column order |
| `queryPrefix` | namespace for nested wire columns (`"user"` → `user.name`) |
| `inline` | `true` enables double-click inline editing of this cell (Pro); text/number/email/date/textarea types. Commits on Enter or blur, cancels on Escape; server grids post the §4 CRUD shape with a partial `data` |

## Filter and search semantics

Operator behavior — inactive entries, literal wildcards in filter values,
wildcards in `limit` conditions — is part of the wire contract and documented in the [protocol](../spec/PROTOCOL.md#21-filter-operators). Client-side
(`table.data`) mode applies the same semantics in the browser; an operator the
backend would reject is skipped there instead of erroring.

## Upload

| Setting | Default | What it does |
|---|---|---|
| `uploadUrl` | `""` | POST endpoint for file uploads (FormData: `file`, `section`, `other` + CSRF token). Set it to enable the uploader; unset, every upload attempt shows "Uploader is not initialized" |
| `uploadProcess(section)` | — | opens the file picker for a field; called by the Pro form's upload button |
| `UploadCallback(value, section)` | — | lands the server's response value in `data[section]` and auto-saves in edit mode. The server answers the §2.3 envelope; `data` is the file descriptor (`{name, downloadkey}`) that the uploader field renders as a download link |
| `DeleteFile(section)` | — | removes the value (needs `deleteUrl`) |

## Print (PDF via the browser)

`table.printable: true` shows the print button — `table.actions.print?.(rows)`
may override it. Printing hides the toolbar, pager and sort icons, shows a
heading when `form.printTitle` (or `form.object`) is set, and Pro keeps rows
unbroken with the header repeating on every page. The browser's Save as PDF is the PDF engine;
there is no library.
