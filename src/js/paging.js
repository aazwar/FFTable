// @ts-check

/**
 * Number of pages for a server-side paged table.
 * Verbatim from the merge base (syncPaging).
 * @param {number} total - total matching rows
 * @param {number} size - page size
 * @returns {number} page count
 */
export function pageCount(total, size) {
    return Math.ceil(total / size);
}

/**
 * First row number displayed on the current page (1-based), 0 for an empty table.
 * @param {number} size - page size
 * @param {number} pos - zero-based page index
 * @param {number} total - total matching rows
 * @returns {number} raw number; the caller formats it
 */
export function firstDisplayed(size, pos, total) {
    if (!total) return 0;
    return size * pos + 1;
}

/**
 * Last row number displayed on the current page, 0 for an empty table.
 * The last page clamps to the total, so partial pages report the true count.
 * @param {number} size - page size
 * @param {number} pos - zero-based page index
 * @param {number} count - page count
 * @param {number} total - total matching rows
 * @returns {number} raw number; the caller formats it
 */
export function lastDisplayed(size, pos, count, total) {
    if (!total) return 0;
    let last =
        pos + 1 == count ? total : size * (pos + 1);
    return last;
}
