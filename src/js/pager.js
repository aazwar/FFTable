// @ts-check

/**
 * The function `pagination` generates a range of page numbers with dots for pagination.
 * @param {number} c - The current page number.
 * @param {number} m - The total number of pages.
 * @returns {(number | string)[]} The pagination numbers with dots indicating gaps.
 */
export function pagination(c, m) {
    let current = c;
    let last = m;
    let delta = 1;
    let left = current - delta;
    let right = current + delta + 1;
    /** @type {number[]} */
    let range = [];
    /** @type {(number | string)[]} */
    let rangeWithDots = [];

    let i;
    for (i = 1; i <= last; i++) {
        if (i == 1 || i == last || (i >= left && i < right)) {
            range.push(i);
        }
    }

    let l = 0;
    range.forEach((i) => {
        if (l) {
            if (i - l === 2) {
                rangeWithDots.push(l + 1);
            } else if (i - l !== 1) {
                rangeWithDots.push("...");
            }
        }
        rangeWithDots.push(i);
        l = i;
    });

    return rangeWithDots;
}
