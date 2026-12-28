# FFTable Protocol v1

The wire contract between the FFTable client and any backend. One protocol,
many adapters: the PHP (PDO) and .NET (Dapper) reference adapters both prove
this document, and any custom backend only needs to satisfy it.

Source of truth: the behavior pinned by the test suite (`test/`) and the
shipped client (`src/js/`). Where this document and the code disagree, the
code wins and the document gets fixed in the same commit.

**Status:** stable draft. Version `1.x` is additive-only (see Compatibility).

## 1. Transport and security

- Single endpoint per table. Every grid operation is `POST` with a JSON body.
  File upload (Pro) is the one `multipart/form-data` exception.
- **CSRF is mandatory.** The client refuses to send a request without a token:
  - JSON requests carry it in the `X-CSRF-TOKEN` header;
  - FormData requests carry it as a `__RequestVerificationToken` field.
  - Token source: the page exposes `window.csrfToken`; the client also accepts
    an explicit token argument.
- The response body must be `application/json`. Non-JSON bodies are client
  errors handled as transport failures (section 8).

## 2. Grid data request (Core)

```jsonc
// POST <table.url>
{
  "pos": 0,             // zero-based page index requested
  "size": 10,           // page size; adapters clamp it to 1–500 (default 30)
  "limit": [            // standing conditions the user cannot clear (master-detail)
    { "col": "orders.customer_id", "op": "=", "value": "42" }
  ],
  "fields": [           // columns to select, query-prefixed when configured
    "users.id", "users.name", "orders.total"
  ],
  "sort": [             // multi-column order, applied left to right
    { "col": "users.name", "sort": "asc" },
    { "col": "orders.total", "sort": "desc" }
  ],
  "searchable": [       // which columns participate in global search
    { "col": "users.name", "op": "LIKE" },
    { "col": "users.email", "op": "LIKE" }
  ],
  "search": "azrul",    // the global search term (empty string = none)
  "filter": [           // per-column filter panel state
    { "col": "orders.total", "op": "BETWEEN", "value": "100", "value2": "500" },
    { "col": "users.active", "op": "=", "value": "1" }
  ]
}
```

`col` values are query-prefixed (`table.column`) when the app configures
`queryPrefix`; adapters must not re-prefix.

The tree view (`table.parentKey` on a wire grid) loads a node's children in
one request — `pos: 0`, `size: 500`, one `=` filter on the parent column —
so a parent with more children than the clamp shows the first 500 — and the
grid writes a warning to the console whenever a node arrives cut short.

### 2.1 Filter operators

| `op` | Semantics | Value fields used |
|---|---|---|
| `LIKE` (also `CONTAINS`, `CONTAIN`), `NOT LIKE` (also `NOT CONTAINS`, `NOT CONTAIN`) | substring match, case-insensitive on every database | `value` |
| `STARTS` (also `START`), `ENDS` (also `END`) | prefix / suffix match, case-insensitive | `value` |
| `IS NULL`, `IS NOT NULL` | null test; a non-empty `value` only switches the entry on | `value` |
| `IN`, `NOT IN` | membership; `value` is a `|`-separated list, each item trimmed and empty items dropped; nothing left is an error | `value` |
| `=` (also `EQ`), `<>` (also `!=`, `NEQ`), `<` (also `LT`), `<=` (also `LTE`), `>` (also `GT`), `>=` (also `GTE`) | scalar comparison — or the two-value form below when `value2` is set | `value`, `value2` |
| `BETWEEN` | inclusive range; needs both values | `value`, `value2` |

`filter` and `limit` entries share the table; operator matching ignores case.

Two-value comparisons, with `value` = a and `value2` = b:

| `op` | Condition |
|---|---|
| `<` | `col < a OR col > b` — outside the range, exclusive |
| `<=` | `col <= a OR col >= b` — outside the range, inclusive |
| `>` | `col > a AND col < b` — inside the range, exclusive |
| `>=` | `col >= a AND col <= b` — inside the range, inclusive |
| `=` | `col = a OR col = b` |
| `<>` | `col <> a AND col <> b` |

An entry whose `value` is empty is inactive — the adapter skips it. `BETWEEN`
with only one of its two values is inactive as well. `value`, `value2` and the
`search` term are trimmed first, as the grid trims what the person typed, so a
whitespace-only value is empty. Values arrive as strings; an adapter that knows
a column's type binds them as that type — and refuses, with a 400, a value the
type cannot take: text for a number, a malformed date. Left to the database,
the same text is nothing on SQLite, an error on SQL Server, and every row on
MySQL, where `'abc'` compares as 0 — a `limit` entry must never widen like
that. What every adapter accepts is the invariant culture for numbers (`1.5`,
`1e3`) and ISO 8601 for dates (`2026-12-31`, `2026-12-31T14:30`); an adapter
may accept more. A column registered without a type is compared as text.

In `filter` values and `search` terms, `%`, `_` and `\` (and `[` on SQL Server)
are literal text, not wildcards: the adapter escapes them. In `limit` entries
they stay wildcards — the application wrote them.

A null never satisfies a comparison, a membership (`IN`, `NOT IN`) or a negated
match (`NOT LIKE`, `<>`): such rows are left out, exactly as SQL leaves them
out — `IS NULL` and `IS NOT NULL` are the way to select them. Equality,
membership and ordering compare the way the database's collation does:
case-sensitive on PostgreSQL and SQLite, case-insensitive under the default
collations of MySQL and SQL Server; only the `LIKE` family is case-insensitive
everywhere. Where a sort column holds nulls or ties the database places them,
and the adapter closes the sort with the table's key so tied rows keep their
page.

An operator outside this table, or a `col` the adapter has not registered in a
`filter`, `limit`, `sort` or `searchable` entry, is an error: the adapter
rejects the request with 400 and a message naming it. It never drops the
condition — a silently skipped `limit` entry would expose rows the application
meant to restrict. Unknown names in `fields` are dropped; when none is left,
every registered column is selected.

### 2.2 Search semantics

`search` applies to every `searchable` column with that entry's own `op`
(`LIKE` when it names none), combined with OR; the term is used as the entry's
`value`. The search box is free text, so a searchable column whose type the
term cannot take is left out of that search instead of failing it: letters
typed into the search box of a grid with a numeric search column still search
its text columns. The result set is then narrowed by AND-ing all active
`filter` entries.

`limit` entries have the same shape and operators as `filter` and are AND-ed
the same way. They come from the application, not the filter panel: the client
sends `table.limit`, or what `masterChanged` returns for a detail table. An
entry with an empty `value` is inactive exactly like a filter entry, so never
build a limit from empty input.

### 2.3 Response

Every response carries the envelope, and the grid payload rides inside
`data` — the client transport unwraps it before the grid reads a field. A
top-level `subset` is ignored and the table renders empty without an error.

```jsonc
// 200 OK
{
  "success": true,
  "data": {
    "subset": [                     // rows for the returned page, object per row
      { "id": 1, "name": "Azrul", "total": 100 },
      { "id": 2, "name": "Budi", "total": 200 }
    ],
    "total": 37,                    // rows matching filter+search (for paging UI)
    "limit": 10,                    // page size the adapter applied, after its clamp (1–500)
    "count": 4,                     // page count, 0 for an empty set; informational — derived client-side
    "pos": 0                        // optional; server-clamped page index
  }
}
```

- `total` must count the **filtered** set, not the table size.
- If the requested `pos` is past the end, the adapter returns the last valid
  page and its own `pos`; the client adopts the server's position.
- The client also adopts the applied page size from `limit` and derives the
  page count as `ceil(total / limit)`. An adapter that clamps `size` must
  report the clamped value, or the grid keeps paging by the size it asked for.
- Row objects: keys are the **unprefixed** field names — the client requests
  `users.name` but reads `row["name"]`, so everything before the last dot is
  dropped. Values are already decoded scalars (dates as `YYYY-MM-DD` strings,
  numbers as JSON numbers, null as `null`).

## 3. Stale-response guard (client-side, informational)

The client tags each request with a sequence number and discards responses
older than the newest one. Adapters need no knowledge of this, but must not
assume requests for the same table arrive serially.

## 4. CRUD operations (Pro)

Form operations POST to the app-configured **`form.url`** — typically a
distinct controller endpoint from the grid endpoint (section 2). One shape
serves create, update, and delete:

```jsonc
// POST <form.url>
{
  "oper": "add",            // "add" | "edit" | "del"
  "data": {                 // every non-virtual field, PK columns included —
    "id": 5,                // for "edit"/"del" the PK columns identify the row
    "name": "Citra",
    "email": "citra@example.com"
  },
  "csrf": "<token>"         // also present as the X-CSRF-TOKEN header
}
```

Which columns identify a row is app configuration (`form.pk`): one name, or
several split by space/pipe/comma for composite keys. The adapter derives the
row from the PK columns inside `data`; a `del` ignores the rest.

Inline cell edits (Pro) post the same shape with a **partial** `data` — the PK
columns plus only the changed field. Servers that read known fields from
`data` need no changes; treat absent keys as unchanged.

### 4.1 Validation failure

```jsonc
// 200 OK — validation is part of the protocol, not an HTTP error status
{
  "success": false,
  "message": "The given data was invalid.",
  "data": { "email": "Email sudah dipakai", "name": "Wajib diisi" }
}
```

`data` maps **field name → message** — the client reads the map from `data`
and renders each message under its field. (Earlier drafts used a top-level
`errors` key; the shipped client never reads that key.) Multiple errors per field: string with line breaks or an array —
both render.

### 4.2 Success

`{ "success": true, "data": { ...row as stored } }` — `data` is optional for
`del`; on `add`/`edit` the client refreshes the grid, so `data` is a display
convenience, not the source of truth.

### 4.3 Bulk transactions (opt-in)

A grid running with `transactional: true` stages add/edit/del locally and
commits them as one atomic post — the server must wrap every `op` in a single
database transaction: **all ops land or none do**. Same endpoint, same field
encoding, same CSRF conventions as §4:

```jsonc
// POST <form.url>
{
  "oper": "bulk",
  "ops": [
    { "oper": "edit", "data": { "id": 5, "qty": 8 } },   // §4 shapes, per op —
    { "oper": "add",  "data": { "name": "Citra" } },     // "edit"/"del" carry the
    { "oper": "del",  "data": { "id": 7 } }              // PK columns inside data
  ],
  "csrf": "<token>"
}
```

Success: `{ "success": true, "data": { "results": [ ...optional per-op echoes ] } }`
— the client refetches the grid after a successful commit, so `results` is a
display convenience, never the source of truth.

Failure is all-or-nothing; per-op validation errors reuse the §4.1 envelope
with `data` keyed by op index:

```jsonc
// 200 OK
{
  "success": false,
  "message": "The given data was invalid.",
  "data": { "2": { "qty": "must be at least 1" } }   // op index → field → message
}
```

Servers without bulk support reject the unknown `oper` (§7) — clients only send
`bulk` when the page opted in, and surface that error to the user.

## 5. File upload and download (Pro)

- Upload: `multipart/form-data` POST to the app-configured `uploadUrl` with
  the CSRF field (section 1) and the file; response follows the CRUD envelope
  (section 4).
- File delete: POST to the app-configured `deleteUrl`, same envelope.
- Download links point at the app-configured `downloadUrl`; the protocol does
  not constrain it beyond requiring a `Content-Disposition: attachment`
  response.
- Async field validation (Pro): POST to the field's configured URL with the
  candidate value; response follows the CRUD envelope — `success: true` means
  the value passes.

## 6. Errors (transport-level)

Non-envelope failures are returned by the client as errors with one of these
shapes, derived from the HTTP layer:

```jsonc
{ "code": 404, "status": 404, "text": "Not Found" }   // non-JSON HTTP error
{ "message": "...", "errors": {...} }                  // envelope failure (section 4.1)
```

The client surfaces these through the dialog adapter; adapters should still
prefer section 4 envelopes for everything the user can act on.

## 7. Compatibility rules

- `1.x` is additive: new optional request fields, new response fields, new
  `op` values, and new opt-in `oper` values (`bulk`, §4.3) that an adapter
  may reject. Adapters must ignore unknown request fields and the client
  ignores unknown response fields.
- A behavior change visible to either side is `2.0` and ships with a
  migration note.
- The envelope (`success` / `code` / errors shape) is the most frozen part:
  34 applications and both adapters depend on it (Hyrum's law applies — the
  quirks pinned in `test/http.test.js` are contracts now).

## 8. Reference behavior pinned by tests

- `test/http.test.js` — transport, CSRF, envelope handling, legacy fallbacks.
- `test/fetching.test.js` — local pipeline (the operator table above, aliases and null
  semantics included), decoder, position and page-size adoption.
- `test/sort.test.js`, `test/pager.test.js`, `test/paging.test.js` —
  client-side state machines consuming these payloads.
- Reference implementations (PDO, Dapper) ship with FFTable Pro and are
  verified against this document there.
