// @ts-check

/**
 * POST JSON (or FormData) with the framework's CSRF conventions and its
 * response-envelope handling. Replaces the util.js global of the same name,
 * so call sites stay untouched. The token source is `globalThis.csrfToken`
 * (identical to `window.csrfToken` in browsers) or the explicit 4th argument.
 *
 * The non-JSON error fallbacks below are inherited environment-specific
 * production behavior (WAF pages, login pages, antiforgery text), kept
 * verbatim because real deployments depend on them; parameterizing them is a
 * pre-release decision.
 *
 * Verbatim from the framework's util.js (fetchData).
 * @param {string} url
 * @param {any} data - payload; FormData is passed as-is
 * @param {boolean} [json=true] - send as JSON; false leaves FormData untouched
 * @param {string | null} [csrfToken=null] - explicit CSRF token override
 * @returns {Promise<any>} resolves with the envelope's `data` field
 */
export function fetchData(url, data, json = true, csrfToken = null) {
    return new Promise((resolve, reject) => {
        /** @type {{ method: string, body: any, headers: Record<string, string> }} */
        let config = {
            method: "POST",
            body: data instanceof FormData ? data : JSON.stringify(data),
            headers: {},
        };

        // Add Content-Type for JSON requests
        if (json) {
            config.headers["Content-Type"] = "application/json";
        }

        csrfToken ??= /** @type {any} */ (globalThis).csrfToken;
        if (!csrfToken) {
            reject("CSRF token is missing; request was not sent");
            return;
        }
        // Add CSRF token: header for JSON, hidden field for FormData
        config.headers["X-CSRF-TOKEN"] = csrfToken;
        if (data instanceof FormData && !data.has("__RequestVerificationToken")) {
            data.append("__RequestVerificationToken", csrfToken);
        }

        fetch(url, config)
            .then(async (response) => {
                const text = await response.text();
                try {
                    const json = JSON.parse(text);
                    return json;
                } catch (err) {
                    switch (response.status) {
                        case 401:
                            reject(
                                `Unauthorized access. Your session may be expired, please relogin`,
                            );
                            break;
                        case 403:
                            reject(`Access denied!`);
                            break;
                        case 400:
                            if (text.includes("antiforgery")) {
                                reject(
                                    `Invalid CSRF token. Your session may have expired, please refresh the page.`,
                                );
                            } else {
                                reject(`Bad request: ${text}`);
                            }
                            break;
                        default:
                            // WAF block page, then other non-JSON error pages
                            let match;
                            if ((match = text.match(/Your support ID is: (\w+)/))) {
                                reject(`WAF rejection<br>${match[0]}`);
                            } else if (
                                (match = text.match(
                                    /<span class="text-xl font-bold">Forbidden<\/span>/,
                                ))
                            ) {
                                reject(`403 - Access forbidden`);
                            } else if (
                                (match = text.match(/input name="password" id="password"/))
                            ) {
                                reject(`Session expired - please relogin`);
                            } else if ((match = text.match(/Error: (.*)/))) {
                                reject(match[0]);
                            } else {
                                reject(`${response.status} - ${response.statusText}`);
                            }
                    }
                }
            })
            .then((json) => {
                if (json.code) {
                    reject(json.status + "<br/><br/>" + json.text);
                } else if (json.success) {
                    resolve(json.data);
                } else {
                    // Reject with an object that carries both the message and any field-level
                    // validation errors, so callers can surface server errors in forms.
                    // toString() keeps existing `popupError(error)` callers rendering cleanly.
                    const error = {
                        message:
                            json.message ||
                            (typeof json.data === "string" ? json.data : "Request failed"),
                        errors:
                            json.data &&
                            typeof json.data === "object" &&
                            !Array.isArray(json.data)
                                ? json.data
                                : null,
                        toString() {
                            return this.message;
                        },
                    };
                    reject(error);
                }
            })
            .catch((e) => reject(e));
    });
}
