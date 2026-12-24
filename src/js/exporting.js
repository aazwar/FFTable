// @ts-check

/**
 * Rows exported as CSV. Cells are escaped by JSON.stringify, so commas,
 * quotes, and newlines inside values stay inside their quotes. Note the two
 * inherited quirks, pinned by tests: null becomes the literal text "null",
 * undefined becomes an empty field.
 * Verbatim from the PHP fork (saveCsv / saveCsvSelected).
 * @param {string[]} titles - column captions
 * @param {string[]} cols - column keys into each row
 * @param {Record<string, any>[]} rows
 * @returns {string} the CSV document
 */
export function toCsv(titles, cols, rows) {
    const header = titles.map((e) => JSON.stringify(e)).join(",");
    const lines = rows.map((row) => {
        const values = cols.map((col) => row[col]);
        return values.map((v) => JSON.stringify(v)).join(",");
    });
    return header + "\n" + lines.join("\n");
}

/**
 * Rows exported as JSON objects, keyed by column caption with a fallback to
 * the column key when the caption is missing.
 * Verbatim from the PHP fork (saveJson).
 * @param {string[]} titles - column captions
 * @param {string[]} cols - column keys into each row
 * @param {Record<string, any>[]} rows
 * @returns {Record<string, any>[]} JSON-ready objects
 */
export function toJson(titles, cols, rows) {
    return rows.map((row) => {
        /** @type {Record<string, any>} */
        const obj = {};
        cols.forEach((col, i) => {
            obj[titles[i] || col] = row[col];
        });
        return obj;
    });
}

/**
 * Rows exported as an HTML table — the classic .xls-as-HTML trick Excel
 * opens without any library. Values are HTML-escaped (&, <, >); null and
 * undefined become empty cells.
 * Verbatim from the PHP fork (saveExcel).
 * @param {string[]} titles - column captions
 * @param {string[]} cols - column keys into each row
 * @param {Record<string, any>[]} rows
 * @returns {string} the HTML table document
 */
export function toXlsHtml(titles, cols, rows) {
    let html = "<table><thead><tr>";
    titles.forEach((t) => {
        html += "<th>" + t + "</th>";
    });
    html += "</tr></thead><tbody>";
    rows.forEach((row) => {
        html += "<tr>";
        cols.forEach((col) => {
            const val = row[col];
            html +=
                "<td>" +
                (val != null
                    ? String(val)
                          .replace(/&/g, "&amp;")
                          .replace(/</g, "&lt;")
                          .replace(/>/g, "&gt;")
                    : "") +
                "</td>";
        });
        html += "</tr>";
    });
    html += "</tbody></table>";
    return html;
}
