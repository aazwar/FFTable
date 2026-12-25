// @ts-check

/**
 * Superscript markers for multi-column sort order, as rendered in table headers.
 * Beyond the ninth column the plain number is shown.
 * @type {string[]}
 */
const smallNumber = ["", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];

/**
 * One active sort column, e.g. { col: 'date', sort: 'asc' }.
 * @typedef {object} SortEntry
 * @property {string} col - column/field name
 * @property {"asc" | "desc"} sort - sort direction
 */

/**
 * Toggle the sort state of one column between 'asc', 'desc' and removed.
 * Verbatim branch logic of the merge base (toggleSortColumn). Returns the new
 * sort array: in multiple mode the input array is mutated in place, in single
 * mode a fresh array may replace it.
 * @param {SortEntry[]} sort - current sort state
 * @param {string} col - column name
 * @param {string} sorting - 'single' or 'multiple'
 * @returns {SortEntry[]} the new sort array
 */
export function toggleSort(sort, col, sorting) {
    if (sorting == "multiple") {
        let idx = sort.findIndex((e) => e.col == col);
        if (idx > -1) {
            if (sort[idx].sort == "asc") {
                sort[idx].sort = "desc";
            } else {
                sort.splice(idx, 1);
            }
        } else {
            sort.push({ col, sort: "asc" });
        }
    } else if (sorting == "single") {
        if (sort[0]?.col == col) {
            if (sort[0].sort == "asc") {
                sort[0].sort = "desc";
            } else {
                sort = [];
            }
        } else {
            sort = [{ col, sort: "asc" }];
        }
    }
    return sort;
}

/**
 * Superscript index of a sorted column header ('¹'..'⁹'); '' when the header
 * shows no order marker. Verbatim from the merge base (sidx).
 * @param {SortEntry[]} sort - current sort state
 * @param {string} field - name of the field
 * @param {string} sorting - 'single' or 'multiple'
 * @returns {string} the small number index order
 */
export function sortIndex(sort, field, sorting) {
    // sort index order number; also shown for a shift-click stack built in
    // single mode — the sort array, not the mode, decides
    if (sorting == "multiple" || sort.length > 1) {
        let idx = sort.findIndex((e) => e.col == field) + 1;
        return smallNumber[idx] ?? String(idx);
    } else {
        return "";
    }
}

/**
 * Value for the aria-sort attribute of a column header. Undefined when the
 * header must not announce sorting (no sorting mode, mode 'none', or the
 * column is not sortable).
 * Verbatim from the PHP fork (ariaSort).
 * @param {SortEntry[]} sort - current sort state
 * @param {string} col - column name
 * @param {string} sorting - 'single', 'multiple', 'none', or empty
 * @param {Record<string, boolean>} sortable - per-column sortable map
 * @returns {"ascending" | "descending" | "none" | undefined}
 */
export function ariaSortValue(sort, col, sorting, sortable) {
    if (!sorting || sorting === "none" || !sortable[col]) return undefined;
    const row = sort.find((e) => e.col == col);
    return row ? (row.sort === "asc" ? "ascending" : "descending") : "none";
}
