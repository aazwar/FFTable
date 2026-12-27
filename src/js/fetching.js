// @ts-check

/**
 * One active sort column, e.g. { col: 'date', sort: 'asc' }.
 * Mirrors the SortEntry typedef in sort.js.
 * @typedef {import('./sort.js').SortEntry} SortEntry
 */

/**
 * Local (client-side) mode: sort a copy of the data, slice one page, and count
 * pages the way the merge base does. The input array is never mutated.
 * Verbatim from the merge base (local branch of fetch()).
 * @param {Record<string, any>[]} data - full local dataset; values compare with
 * JS relational operators exactly like the merge base (coercion semantics)
 * @param {SortEntry[]} sort - active sort columns
 * @param {number} pos - zero-based page index
 * @param {number} size - page size
 * @returns {{ rows: Record<string, any>[], total: number, count: number, pos: number }} the
 * clamped zero-based page actually shown
 */
export function localPage(data, sort, pos, size) {
    let rows = [...data];
    if (sort.length) {
        rows.sort((a, b) => {
            for (let sortField of sort) {
                let field = sortField.col;
                let sortOrder = sortField.sort;
                if (a[field] < b[field]) return sortOrder === "asc" ? -1 : 1;
                if (a[field] > b[field]) return sortOrder === "asc" ? 1 : -1;
            }
            return 0;
        });
    }
    let total = data.length;
    let count =
        Math.floor(total / size) + (total % size ? 1 : 0);
    // mirror pageFromResponse: a position past the last page (filters narrowed
    // the dataset, a restored state, a hand-edited URL) clamps into the valid
    // range instead of painting an empty or tail-scrambled grid
    const page = Math.max(0, Math.min(pos || 0, Math.max(0, count - 1)));
    rows = rows.slice(page * size, (page + 1) * size);
    return { rows, total, count, pos: page };
}

/**
 * Apply field decoders to a server response subset, in place.
 * Verbatim from the merge base (decoder block of fetch()).
 * @param {Record<string, any>[]} rows - response subset
 * @param {{ name: string, decoder?: (value: any, name: string, row: Record<string, any>) => any }[]} fields
 * @returns {Record<string, any>[]} the same rows
 */
export function decodeRows(rows, fields) {
    if (fields.some((e) => e.decoder)) {
        rows.forEach((r) => {
            fields
                .filter((e) => e.decoder)
                .forEach((f) => {
                    const decoder = f.decoder;
                    if (decoder) r[f.name] = decoder(r[f.name], f.name, r);
                });
        });
    }
    return rows;
}

/**
 * Client-side quick filter: every whitespace-separated term must occur as a
 * case-insensitive substring in at least one of the given columns. Never sent
 * over the wire.
 * @param {Record<string, any>[]} rows - decoded rows
 * @param {string} term - the raw input; empty or blank means "no filtering"
 * @param {string[]} cols - visible column names to match against
 * @returns {Record<string, any>[]}
 */
export function quickMatch(rows, term, cols) {
    const terms = String(term ?? "")
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);
    if (terms.length === 0 || cols.length === 0) return rows;
    return rows.filter((r) => {
        const hay = cols.map((c) => String(r[c] ?? "").toLowerCase());
        return terms.every((t) => hay.some((h) => h.includes(t)));
    });
}

/**
 * The comparison an operator names, its word aliases included: `searchable: "gte"`
 * sends op "gte", and an application may write "lte" in table.limit (protocol 2.1).
 * @param {string} op - upper-cased operator
 * @returns {string} the operator itself when it names no comparison
 */
function comparisonOf(op) {
    switch (op) {
        case "EQ":
            return "=";
        case "NEQ":
        case "!=":
            return "<>";
        case "LT":
            return "<";
        case "LTE":
            return "<=";
        case "GT":
            return ">";
        case "GTE":
            return ">=";
        default:
            return op;
    }
}

/**
 * Local (client-side) mode: apply the filter panel and the toolbar search to the
 * dataset, with the operator semantics of protocol 2.1–2.2. An entry with
 * an empty value is inactive; an operator the backend would reject matches
 * nothing here, with a console warning — skipped, it would let every row through.
 * @param {Record<string, any>[]} rows - full local dataset
 * @param {{ filter?: { col: string, name?: string, op?: string, value?: string, value2?: string }[], limit?: { col: string, name?: string, op?: string, value?: string, value2?: string }[], search?: string, searchable?: { col: string, op?: string }[] }} params
 * @param {{ name: string, queryPrefix?: string }[]} fields - for resolving a
 *   query-prefixed column (`u.note`) to its plain row key (`note`)
 * @returns {Record<string, any>[]} filtered copy; the input is never mutated
 */
export function localMatch(rows, params, fields) {
    const wireToName = new Map(
        fields.map((f) => [f.queryPrefix ? `${f.queryPrefix}.${f.name}` : f.name, f.name]),
    );
    /** @param {{ col: string, name?: string }} entry */
    const keyOf = (entry) => entry.name ?? wireToName.get(entry.col) ?? entry.col;
    /**
     * @param {any} a
     * @param {any} b
     */
    const numeric = (a, b) => {
        const na = Number(a);
        const nb = Number(b);
        return String(a).trim() !== "" && String(b).trim() !== "" && Number.isFinite(na) && Number.isFinite(nb) ? [na, nb] : null;
    };
    /**
     * @param {any} a
     * @param {any} b
     */
    const cmp = (a, b) => {
        const pair = numeric(a, b);
        if (pair) return pair[0] < pair[1] ? -1 : pair[0] > pair[1] ? 1 : 0;
        const sa = String(a ?? "").toLowerCase();
        const sb = String(b ?? "").toLowerCase();
        return sa < sb ? -1 : sa > sb ? 1 : 0;
    };
    /**
     * @param {any} a
     * @param {any} b
     */
    const equals = (a, b) => cmp(a, b) === 0;
    /** @param {string} s */
    const literal = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    /**
     * @param {any} value
     * @param {string} term
     * @param {{ front?: boolean, back?: boolean, negate?: boolean, wild?: boolean }} [o]
     */
    const like = (value, term, { front = false, back = false, negate = false, wild = false } = {}) => {
        // wild mode (limit conditions): % and _ are active SQL wildcards;
        // filter mode keeps them literal (protocol 2.1)
        const pattern = wild
            ? literal(term).replace(/%/g, "[\\s\\S]*").replace(/_/g, "[\\s\\S]")
            : literal(term);
        const rx = new RegExp(`${front ? "^" : ""}${pattern}${back ? "$" : ""}`, "i");
        return negate !== rx.test(String(value ?? ""));
    };
    /**
     * Build one row predicate for a protocol entry (or a search entry).
     * @param {{ col: string, name?: string, op?: string, value?: string, value2?: string, blank?: boolean }} entry
     * @param {boolean} [wild] - limit semantics: % and _ act as wildcards
     * @returns {(r: Record<string, any>) => boolean}
     */
    const condition = (entry, wild = false) => {
        // a facet's "(blank)" box selects null and empty values, which a pipe-joined list cannot carry
        const blank = entry.blank === true;
        const value = String(entry.value ?? "").trim();
        const value2 = String(entry.value2 ?? "").trim();
        if (value === "" && !blank) return () => true; // an entry without a value is inactive (protocol 2.1)
        const key = keyOf(entry);
        const op = String(entry.op || "LIKE").toUpperCase();
        /**
         * SQL semantics: a null never satisfies a comparison, a membership or a
         * negated match — so a local grid shows the rows a wire grid shows.
         * @param {(r: Record<string, any>) => boolean} test
         * @returns {(r: Record<string, any>) => boolean}
         */
        const notNull = (test) => (r) => r[key] != null && test(r);
        switch (op) {
            case "LIKE":
            case "CONTAINS":
            case "CONTAIN":
                return (r) => like(r[key], value, { wild });
            case "NOT LIKE":
            case "NOT CONTAINS":
            case "NOT CONTAIN":
                return notNull((r) => like(r[key], value, { negate: true, wild }));
            case "STARTS":
            case "START":
                return (r) => like(r[key], value, { front: true, wild });
            case "ENDS":
            case "END":
                return (r) => like(r[key], value, { back: true, wild });
            case "IS NULL":
                return (r) => r[key] == null;
            case "IS NOT NULL":
                return (r) => r[key] != null;
            case "BETWEEN":
                // a half-filled range is inactive (protocol 2.1)
                return value2 === "" ? () => true : notNull((r) => cmp(r[key], value) >= 0 && cmp(r[key], value2) <= 0);
            case "IN":
            case "NOT IN": {
                const items = value.split("|").map((s) => s.trim()).filter(Boolean);
                if (items.length === 0 && !blank) {
                    // "nothing left is an error" — the adapter rejects it; skipped here, the entry would let every row through
                    console.warn(`FFTable: an IN list with nothing in it (protocol 2.1) — the entry matches nothing`);
                    return () => false;
                }
                /** @type {(r: Record<string, any>) => boolean} */
                const hit = (r) => (blank || r[key] != null) && ((blank && (r[key] == null || r[key] === "")) || items.some((item) => equals(r[key], item)));
                // a null is a value only when "(blank)" is checked
                return op === "IN" ? hit : notNull((r) => !hit(r));
            }
        }
        const c = comparisonOf(op);
        if (!["=", "<>", "<", "<=", ">", ">="].includes(c)) {
            // the adapter answers a request like this with a 400; skipped here, the entry
            // would let the whole table through, standing conditions included
            console.warn(`FFTable: unsupported filter operator "${op}" (protocol 2.1) — the entry matches nothing`);
            return () => false;
        }
        switch (c) {
            case "=":
                return notNull((r) => equals(r[key], value) || (value2 !== "" && equals(r[key], value2)));
            case "<>":
                return notNull((r) => !equals(r[key], value) && (value2 === "" || !equals(r[key], value2)));
            case "<":
                return notNull((r) => cmp(r[key], value) < 0 || (value2 !== "" && cmp(r[key], value2) > 0));
            case "<=":
                return notNull((r) => cmp(r[key], value) <= 0 || (value2 !== "" && cmp(r[key], value2) >= 0));
            case ">":
                return notNull((r) => cmp(r[key], value) > 0 && (value2 === "" || cmp(r[key], value2) < 0));
            default:
                return notNull((r) => cmp(r[key], value) >= 0 && (value2 === "" || cmp(r[key], value2) <= 0));
        }
    };
    // each predicate is built once per entry, never once per row
    const standing = (params.limit ?? []).map((entry) => condition(entry, true)); // master-detail conditions
    const panel = (params.filter ?? []).map((entry) => condition(entry));
    const search = String(params.search ?? "").trim();
    const parts = search === "" ? [] : (params.searchable ?? []).map((entry) => condition({ ...entry, value: search }));
    return rows.filter(
        (r) => standing.every((test) => test(r)) && panel.every((test) => test(r)) && (parts.length === 0 || parts.some((part) => part(r))),
    );
}

/**
 * Compute page state from a server response. The server's clamped position
 * wins over the requested one, so UI and params stay in sync when the
 * requested page is out of range. pos 0 is a valid clamp and is adopted.
 * The adapter also clamps the page size (1–500); the grid pages by the size
 * it applied, or the page count and the footer range disagree with the rows.
 * Page math verbatim from the merge base (normal pagination branch of fetch()).
 * @param {{ total?: number, pos?: number, limit?: number }} response
 * @param {number} size - requested page size
 * @param {number} requestedPos - zero-based page index that was requested
 * @returns {{ total: number, count: number, pos: number, size: number }} the
 *   page size the adapter applied, falling back to the requested one
 */
export function pageFromResponse(response, size, requestedPos) {
    let total = response.total || 0;
    const limit = response.limit;
    const applied = typeof limit === "number" && limit > 0 ? limit : size;
    let count = Math.ceil(total / applied);
    let pos = response.pos ?? requestedPos;
    return { total, count, pos, size: applied };
}
