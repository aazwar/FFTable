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
 * @returns {{ rows: Record<string, any>[], total: number, count: number }}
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
    rows = rows.slice(pos * size, (pos + 1) * size);
    let total = data.length;
    let count =
        Math.floor(total / size) + (total % size ? 1 : 0);
    return { rows, total, count };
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
 * Compute page state from a server response. The server's clamped position
 * wins over the requested one, so UI and params stay in sync when the
 * requested page is out of range. pos 0 is a valid clamp and is adopted.
 * Verbatim from the merge base (normal pagination branch of fetch()).
 * @param {{ total?: number, pos?: number }} response
 * @param {number} size - page size
 * @param {number} requestedPos - zero-based page index that was requested
 * @returns {{ total: number, count: number, pos: number }}
 */
export function pageFromResponse(response, size, requestedPos) {
    let total = response.total || 0;
    let count = Math.ceil(total / size);
    let pos = response.pos ?? requestedPos;
    return { total, count, pos };
}
