// @ts-check

/**
 * Rows exported as CSV, as a UTF-8 document with a leading BOM so Excel
 * detects the encoding. Cells are CSV-escaped (quoted, quotes doubled), not
 * JSON-escaped: Excel and Google Sheets read "" but not \" — the JSON form
 * shifted every following column as soon as a value contained a quote.
 * String cells that could start a formula or a DDE call (= + - @, or a
 * leading tab/CR) get a leading apostrophe so Excel shows them as text;
 * numbers are untouched, so negative numbers stay numeric. Two quirks
 * inherited from the PHP fork, pinned by tests: null
 * becomes the unquoted literal null, undefined becomes an empty field.
 * Ported from the PHP fork (saveCsv / saveCsvSelected); escaping and BOM
 * deliberately diverge from the fork for Excel compatibility.
 * @param {string[]} titles - column captions
 * @param {string[]} cols - column keys into each row
 * @param {Record<string, any>[]} rows
 * @returns {string} the CSV document
 */
export function toCsv(titles, cols, rows) {
    const cell = (/** @type {any} */ v) => {
        if (v === undefined) return "";
        if (v === null) return "null";
        if (typeof v === "string") {
            if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
            return '"' + v.replace(/"/g, '""') + '"';
        }
        if (typeof v === "number" || typeof v === "boolean") return String(v);
        return '"' + JSON.stringify(v).replace(/"/g, '""') + '"';
    };
    const header = titles.map(cell).join(",");
    const lines = rows.map((row) => {
        const values = cols.map((col) => cell(row[col]));
        return values.join(",");
    });
    return "\uFEFF" + header + "\n" + lines.join("\n");
}

/**
 * Selected rows formatted for the clipboard: tab-separated columns with a
 * header row, so a paste lands in spreadsheet cells directly. Values are
 * plain strings — null/undefined become empty cells (paste noise, unlike the
 * file exports where the literal "null" is a pinned fork quirk) and embedded
 * tabs/newlines are flattened to spaces so they cannot split a cell.
 * @param {string[]} titles - column captions
 * @param {string[]} cols - column keys into each row
 * @param {Record<string, any>[]} rows
 * @returns {string} the clipboard text
 */
export function toTsv(titles, cols, rows) {
    const cell = (/** @type {any} */ v) => String(v ?? "").replace(/[\t\n\r]+/g, " ");
    const header = titles.map(cell).join("\t");
    const lines = rows.map((row) => cols.map((col) => cell(row[col])).join("\t"));
    return [header, ...lines].join("\n");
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
 * undefined become empty cells. The document starts with a UTF-8 BOM so
 * Excel detects the charset (bare HTML made it guess ANSI).
 * Structure verbatim from the PHP fork (saveExcel).
 * @param {string[]} titles - column captions
 * @param {string[]} cols - column keys into each row
 * @param {Record<string, any>[]} rows
 * @returns {string} the HTML table document
 */
export function toXlsHtml(titles, cols, rows) {
    const parts = ["\uFEFF<table><thead><tr>"];
    titles.forEach((t) => {
        parts.push("<th>" + t + "</th>");
    });
    parts.push("</tr></thead><tbody>");
    rows.forEach((row) => {
        parts.push("<tr>");
        cols.forEach((col) => {
            const val = row[col];
            parts.push(
                "<td>" +
                    (val != null
                        ? String(val)
                              .replace(/&/g, "&amp;")
                              .replace(/</g, "&lt;")
                              .replace(/>/g, "&gt;")
                        : "") +
                    "</td>",
            );
        });
        parts.push("</tr>");
    });
    parts.push("</tbody></table>");
    return parts.join("");
}
